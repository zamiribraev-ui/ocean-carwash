begin;

alter table public.locations
    add column if not exists queue_invite_window_minutes integer not null default 15 check (queue_invite_window_minutes between 5 and 120),
    add column if not exists fasttrack_surcharge numeric(10, 2) not null default 3000 check (fasttrack_surcharge >= 0);

alter table public.bookings
    add column if not exists fasttrack_enabled boolean not null default false,
    add column if not exists fasttrack_surcharge numeric(10, 2) not null default 0 check (fasttrack_surcharge >= 0);

update public.locations
   set name = 'Ocean Carwash Central',
       slug = 'ocean-carwash-central',
       queue_invite_window_minutes = coalesce(queue_invite_window_minutes, 15),
       fasttrack_surcharge = coalesce(fasttrack_surcharge, 3000),
       updated_at = timezone('utc', now())
 where id = '11111111-1111-1111-1111-111111111111'
    or slug = 'fasttrack-central'
    or name = 'FastTrack Wash Central';

update public.bookings
   set fasttrack_enabled = coalesce(fasttrack_enabled, false),
       fasttrack_surcharge = coalesce(fasttrack_surcharge, 0),
       updated_at = timezone('utc', now())
 where fasttrack_enabled is null
    or fasttrack_surcharge is null;

update public.notification_templates
   set body = 'Здравствуйте, {{customer_name}}! В Ocean Carwash скоро подходит ваша очередь на {{service_name}}. {{fasttrack_note}}Мы будем готовы принять вас примерно в {{slot_time}}. Если вы уже выезжаете, просто ответьте на это сообщение.',
       updated_at = timezone('utc', now())
 where template_key = 'queue_invite_whatsapp';

update public.notification_templates
   set body = 'Здравствуйте, {{customer_name}}! В Ocean Carwash есть рекомендация по вашему автомобилю: {{recommendation_title}}. Ответьте на это сообщение, если хотите подобрать удобное время.',
       updated_at = timezone('utc', now())
 where template_key = 'service_followup_whatsapp';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
    new.updated_at = timezone('utc', now());
    return new;
end;
$$;

create or replace function public.local_to_timestamptz(
    p_date date,
    p_time time,
    p_timezone text
)
returns timestamptz
language sql
immutable
set search_path = public
as $$
    select make_timestamptz(
        extract(year from p_date)::int,
        extract(month from p_date)::int,
        extract(day from p_date)::int,
        extract(hour from p_time)::int,
        extract(minute from p_time)::int,
        extract(second from p_time),
        p_timezone
    );
$$;

create or replace function public.create_booking(
    p_location_id uuid,
    p_service_id uuid,
    p_vehicle_id uuid,
    p_slot_start timestamptz,
    p_customer_note text default null,
    p_fasttrack_enabled boolean default false,
    p_fasttrack_surcharge numeric default null
)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_id uuid;
    v_vehicle public.vehicles;
    v_service public.services;
    v_location public.locations;
    v_booking_date date;
    v_slot_end timestamptz;
    v_available boolean;
    v_assigned_bay uuid;
    v_booking public.bookings;
    v_effective_fasttrack_surcharge numeric(10, 2) := 0;
begin
    v_user_id := auth.uid();

    if v_user_id is null then
        raise exception 'Authentication required';
    end if;

    select * into v_vehicle
      from public.vehicles
     where id = p_vehicle_id
       and customer_id = v_user_id;

    if not found then
        raise exception 'Vehicle not found for current user';
    end if;

    select * into v_service
      from public.services
     where id = p_service_id
       and is_active = true
       and (location_id is null or location_id = p_location_id)
       and service_type = 'wash';

    if not found then
        raise exception 'Service is not available for booking';
    end if;

    select * into v_location
      from public.locations
     where id = p_location_id
       and is_active = true;

    if not found then
        raise exception 'Location is not active';
    end if;

    if coalesce(p_fasttrack_enabled, false) then
        v_effective_fasttrack_surcharge := coalesce(p_fasttrack_surcharge, v_location.fasttrack_surcharge, 0);
    end if;

    v_booking_date := (p_slot_start at time zone v_location.timezone)::date;
    v_slot_end := p_slot_start + make_interval(mins => v_service.duration_minutes);

    perform pg_advisory_xact_lock(hashtextextended(p_location_id::text || ':' || p_slot_start::text, 0));

    select exists (
        select 1
          from public.get_available_slots(p_location_id, p_service_id, v_booking_date) s
         where s.slot_start = p_slot_start
    )
    into v_available;

    if not v_available then
        raise exception 'Selected slot is no longer available';
    end if;

    select wb.id
      into v_assigned_bay
      from public.wash_bays wb
     where wb.location_id = p_location_id
       and wb.is_active = true
       and not exists (
           select 1
             from public.bookings b
            where b.wash_bay_id = wb.id
              and b.status not in ('cancelled', 'no_show')
              and b.slot_start < v_slot_end
              and b.slot_end > p_slot_start
       )
     order by wb.sort_order, wb.name
     limit 1;

    insert into public.bookings (
        location_id,
        service_id,
        customer_id,
        vehicle_id,
        wash_bay_id,
        slot_start,
        slot_end,
        status,
        fasttrack_enabled,
        fasttrack_surcharge,
        customer_note
    )
    values (
        p_location_id,
        p_service_id,
        v_user_id,
        p_vehicle_id,
        v_assigned_bay,
        p_slot_start,
        v_slot_end,
        'booked',
        coalesce(p_fasttrack_enabled, false),
        v_effective_fasttrack_surcharge,
        p_customer_note
    )
    returning * into v_booking;

    return v_booking;
end;
$$;

create or replace function public.create_booking(
    p_location_id uuid,
    p_service_id uuid,
    p_vehicle_id uuid,
    p_slot_start timestamptz,
    p_customer_note text default null
)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
begin
    return public.create_booking(
        p_location_id,
        p_service_id,
        p_vehicle_id,
        p_slot_start,
        p_customer_note,
        false,
        null
    );
end;
$$;

create or replace function public.mark_invite_ready_bookings(
    p_window_minutes integer default null,
    p_location_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
    v_rows integer := 0;
begin
    if auth.uid() is not null and not public.is_staff() then
        raise exception 'Only staff can mark invite-ready bookings';
    end if;

    update public.bookings b
       set status = 'invite_ready',
           updated_at = timezone('utc', now())
      from public.locations l
     where b.status in ('booked', 'confirmed')
       and b.location_id = l.id
       and b.slot_start >= timezone('utc', now())
       and b.slot_start <= timezone('utc', now()) + make_interval(mins => coalesce(p_window_minutes, l.queue_invite_window_minutes, 15))
       and (p_location_id is null or b.location_id = p_location_id);

    get diagnostics v_rows = row_count;
    return v_rows;
end;
$$;

create or replace function public.get_operator_queue(
    p_target_date date default current_date,
    p_location_id uuid default null
)
returns table (
    booking_id uuid,
    location_id uuid,
    location_name text,
    service_name text,
    customer_id uuid,
    customer_name text,
    phone text,
    vehicle_id uuid,
    vehicle_label text,
    slot_start timestamptz,
    slot_end timestamptz,
    status public.booking_status,
    invite_ready boolean,
    fasttrack_enabled boolean,
    fasttrack_surcharge numeric
)
language plpgsql
security definer
set search_path = public
as $$
begin
    if auth.uid() is not null and not public.is_staff() then
        raise exception 'Only staff can view the operator queue';
    end if;

    return query
    select
        b.id as booking_id,
        b.location_id,
        l.name as location_name,
        s.name as service_name,
        b.customer_id,
        p.full_name as customer_name,
        p.phone,
        v.id as vehicle_id,
        trim(v.brand || ' ' || v.model || ' ' || coalesce(v.plate_number, '')) as vehicle_label,
        b.slot_start,
        b.slot_end,
        b.status,
        (
            b.status = 'invite_ready'
            or (
                b.status in ('booked', 'confirmed')
                and b.slot_start >= timezone('utc', now())
                and b.slot_start <= timezone('utc', now()) + make_interval(mins => l.queue_invite_window_minutes)
            )
        ) as invite_ready,
        b.fasttrack_enabled,
        b.fasttrack_surcharge
    from public.bookings b
    join public.locations l on l.id = b.location_id
    join public.services s on s.id = b.service_id
    join public.profiles p on p.id = b.customer_id
    join public.vehicles v on v.id = b.vehicle_id
    where (b.slot_start at time zone l.timezone)::date = p_target_date
      and (p_location_id is null or b.location_id = p_location_id)
    order by
        case when b.fasttrack_enabled then 0 else 1 end,
        b.slot_start,
        p.full_name;
end;
$$;

grant execute on function public.create_booking(uuid, uuid, uuid, timestamptz, text, boolean, numeric) to authenticated;

commit;
