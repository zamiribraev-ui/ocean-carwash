begin;

create extension if not exists pgcrypto;

do $$
begin
    if not exists (select 1 from pg_type where typname = 'app_role') then
        create type public.app_role as enum ('customer', 'operator', 'admin');
    end if;

    if not exists (select 1 from pg_type where typname = 'service_type') then
        create type public.service_type as enum ('wash', 'oil_change', 'maintenance', 'detailing');
    end if;

    if not exists (select 1 from pg_type where typname = 'booking_status') then
        create type public.booking_status as enum (
            'booked',
            'confirmed',
            'invite_ready',
            'invited',
            'arrived',
            'in_service',
            'completed',
            'no_show',
            'cancelled'
        );
    end if;

    if not exists (select 1 from pg_type where typname = 'notification_channel') then
        create type public.notification_channel as enum ('sms', 'whatsapp');
    end if;

    if not exists (select 1 from pg_type where typname = 'notification_status') then
        create type public.notification_status as enum (
            'queued',
            'sent',
            'delivered',
            'read',
            'failed'
        );
    end if;

    if not exists (select 1 from pg_type where typname = 'recommendation_kind') then
        create type public.recommendation_kind as enum ('oil_change', 'maintenance', 'detailing');
    end if;

    if not exists (select 1 from pg_type where typname = 'recommendation_status') then
        create type public.recommendation_status as enum ('open', 'dismissed', 'completed');
    end if;
end $$;

create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    full_name text,
    phone text unique,
    role public.app_role not null default 'customer',
    whatsapp_service_consent boolean not null default false,
    marketing_consent boolean not null default false,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.locations (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text not null unique,
    address text,
    timezone text not null default 'UTC',
    queue_invite_window_minutes integer not null default 15 check (queue_invite_window_minutes between 5 and 120),
    fasttrack_surcharge numeric(10, 2) not null default 3000 check (fasttrack_surcharge >= 0),
    is_active boolean not null default true,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.wash_bays (
    id uuid primary key default gen_random_uuid(),
    location_id uuid not null references public.locations (id) on delete cascade,
    name text not null,
    sort_order integer not null default 1,
    is_active boolean not null default true,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    unique (location_id, name)
);

create table if not exists public.services (
    id uuid primary key default gen_random_uuid(),
    location_id uuid references public.locations (id) on delete cascade,
    name text not null,
    slug text not null,
    description text,
    service_type public.service_type not null default 'wash',
    duration_minutes integer not null check (duration_minutes between 10 and 480),
    price numeric(10, 2),
    is_active boolean not null default true,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists idx_services_location_slug
on public.services (coalesce(location_id, '00000000-0000-0000-0000-000000000000'::uuid), slug);

create table if not exists public.business_hours (
    id uuid primary key default gen_random_uuid(),
    location_id uuid not null references public.locations (id) on delete cascade,
    weekday integer not null check (weekday between 0 and 6),
    open_time time not null,
    close_time time not null,
    slot_interval_minutes integer not null default 15 check (slot_interval_minutes between 5 and 120),
    is_closed boolean not null default false,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    unique (location_id, weekday),
    check (close_time > open_time)
);

create table if not exists public.vehicles (
    id uuid primary key default gen_random_uuid(),
    customer_id uuid not null references public.profiles (id) on delete cascade,
    plate_number text not null,
    brand text not null,
    model text not null,
    year integer check (year between 1980 and 2100),
    mileage integer not null default 0 check (mileage >= 0),
    last_oil_change_at date,
    last_service_at date,
    last_detailing_at date,
    is_primary boolean not null default false,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    unique (customer_id, plate_number)
);

create table if not exists public.bookings (
    id uuid primary key default gen_random_uuid(),
    location_id uuid not null references public.locations (id) on delete restrict,
    service_id uuid not null references public.services (id) on delete restrict,
    customer_id uuid not null references public.profiles (id) on delete cascade,
    vehicle_id uuid not null references public.vehicles (id) on delete restrict,
    wash_bay_id uuid references public.wash_bays (id) on delete set null,
    slot_start timestamptz not null,
    slot_end timestamptz not null,
    status public.booking_status not null default 'booked',
    fasttrack_enabled boolean not null default false,
    fasttrack_surcharge numeric(10, 2) not null default 0 check (fasttrack_surcharge >= 0),
    customer_note text,
    operator_note text,
    invited_at timestamptz,
    arrived_at timestamptz,
    completed_at timestamptz,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    check (slot_end > slot_start)
);

create table if not exists public.booking_status_events (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid not null references public.bookings (id) on delete cascade,
    status public.booking_status not null,
    changed_by uuid references public.profiles (id) on delete set null,
    payload jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.notification_templates (
    id uuid primary key default gen_random_uuid(),
    template_key text not null unique,
    name text not null,
    channel public.notification_channel not null,
    body text not null,
    is_active boolean not null default true,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.notification_logs (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid references public.bookings (id) on delete set null,
    customer_id uuid not null references public.profiles (id) on delete cascade,
    template_id uuid references public.notification_templates (id) on delete set null,
    channel public.notification_channel not null,
    status public.notification_status not null default 'queued',
    provider_message_id text,
    error_text text,
    payload jsonb not null default '{}'::jsonb,
    requested_at timestamptz not null default timezone('utc', now()),
    delivered_at timestamptz,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.service_recommendations (
    id uuid primary key default gen_random_uuid(),
    customer_id uuid not null references public.profiles (id) on delete cascade,
    vehicle_id uuid not null references public.vehicles (id) on delete cascade,
    booking_id uuid references public.bookings (id) on delete set null,
    recommendation_kind public.recommendation_kind not null,
    status public.recommendation_status not null default 'open',
    title text not null,
    message text not null,
    score integer not null default 50 check (score between 0 and 100),
    source text not null default 'rule',
    due_at date,
    last_sent_at timestamptz,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_wash_bays_location_id on public.wash_bays (location_id);
create index if not exists idx_services_location_id on public.services (location_id);
create index if not exists idx_business_hours_location_id on public.business_hours (location_id);
create index if not exists idx_vehicles_customer_id on public.vehicles (customer_id);
create index if not exists idx_bookings_customer_id on public.bookings (customer_id);
create index if not exists idx_bookings_location_start on public.bookings (location_id, slot_start);
create index if not exists idx_bookings_status_start on public.bookings (status, slot_start);
create index if not exists idx_booking_status_events_booking_id on public.booking_status_events (booking_id, created_at desc);
create index if not exists idx_notification_logs_provider_message_id on public.notification_logs (provider_message_id);
create index if not exists idx_notification_logs_customer_id on public.notification_logs (customer_id, created_at desc);
create index if not exists idx_service_recommendations_customer_id on public.service_recommendations (customer_id, status, due_at);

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

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.profiles (id, full_name, phone)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'full_name', ''),
        new.phone
    )
    on conflict (id) do update
        set phone = excluded.phone,
            updated_at = timezone('utc', now());
    return new;
end;
$$;

create or replace function public.current_user_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
    select coalesce(
        (select role from public.profiles where id = auth.uid()),
        'customer'::public.app_role
    );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select public.current_user_role() in ('operator'::public.app_role, 'admin'::public.app_role);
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

create or replace function public.get_available_slots(
    p_location_id uuid,
    p_service_id uuid,
    p_booking_date date
)
returns table (
    slot_start timestamptz,
    slot_end timestamptz,
    available_bays integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
    v_duration_minutes integer;
    v_slot_interval integer;
    v_open_ts timestamptz;
    v_close_ts timestamptz;
    v_active_bays integer;
    v_timezone text;
begin
    select s.duration_minutes, l.timezone
      into v_duration_minutes, v_timezone
      from public.services s
      join public.locations l on l.id = p_location_id
     where s.id = p_service_id
       and s.is_active = true
       and (s.location_id is null or s.location_id = p_location_id)
       and s.service_type = 'wash';

    if v_duration_minutes is null then
        return;
    end if;

    select bh.slot_interval_minutes,
           public.local_to_timestamptz(p_booking_date, bh.open_time, v_timezone),
           public.local_to_timestamptz(p_booking_date, bh.close_time, v_timezone)
      into v_slot_interval, v_open_ts, v_close_ts
      from public.business_hours bh
     where bh.location_id = p_location_id
       and bh.weekday = extract(dow from p_booking_date)::int
       and bh.is_closed = false;

    if v_slot_interval is null then
        return;
    end if;

    select count(*)
      into v_active_bays
      from public.wash_bays wb
     where wb.location_id = p_location_id
       and wb.is_active = true;

    if coalesce(v_active_bays, 0) = 0 then
        return;
    end if;

    return query
    with generated_slots as (
        select gs as slot_start
          from generate_series(
                   v_open_ts,
                   v_close_ts - make_interval(mins => v_duration_minutes),
                   make_interval(mins => v_slot_interval)
               ) as gs
    ),
    overlapping as (
        select
            gs.slot_start,
            count(b.id)::int as overlap_count
        from generated_slots gs
        left join public.bookings b
          on b.location_id = p_location_id
         and b.status not in ('cancelled', 'no_show')
         and b.slot_start < gs.slot_start + make_interval(mins => v_duration_minutes)
         and b.slot_end > gs.slot_start
        group by gs.slot_start
    )
    select
        gs.slot_start,
        gs.slot_start + make_interval(mins => v_duration_minutes) as slot_end,
        greatest(v_active_bays - coalesce(o.overlap_count, 0), 0)::int as available_bays
    from generated_slots gs
    left join overlapping o on o.slot_start = gs.slot_start
    where coalesce(o.overlap_count, 0) < v_active_bays
    order by gs.slot_start;
end;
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

create or replace function public.update_booking_status(
    p_booking_id uuid,
    p_new_status public.booking_status,
    p_note text default null
)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
    v_booking public.bookings;
begin
    if auth.uid() is not null and not public.is_staff() then
        raise exception 'Only staff can change booking statuses';
    end if;

    update public.bookings
       set status = p_new_status,
           invited_at = case when p_new_status = 'invited' then timezone('utc', now()) else invited_at end,
           arrived_at = case when p_new_status = 'arrived' then timezone('utc', now()) else arrived_at end,
           completed_at = case when p_new_status = 'completed' then timezone('utc', now()) else completed_at end,
           operator_note = coalesce(p_note, operator_note),
           updated_at = timezone('utc', now())
     where id = p_booking_id
     returning * into v_booking;

    if not found then
        raise exception 'Booking not found';
    end if;

    return v_booking;
end;
$$;

create or replace function public.upsert_vehicle(
    p_vehicle_id uuid default null,
    p_plate_number text default null,
    p_brand text default null,
    p_model text default null,
    p_year integer default null,
    p_mileage integer default null,
    p_last_oil_change_at date default null,
    p_last_service_at date default null,
    p_last_detailing_at date default null,
    p_is_primary boolean default false
)
returns public.vehicles
language plpgsql
security definer
set search_path = public
as $$
declare
    v_user_id uuid;
    v_vehicle public.vehicles;
begin
    v_user_id := auth.uid();

    if v_user_id is null then
        raise exception 'Authentication required';
    end if;

    if p_is_primary then
        update public.vehicles
           set is_primary = false
         where customer_id = v_user_id;
    end if;

    if p_vehicle_id is null then
        insert into public.vehicles (
            customer_id,
            plate_number,
            brand,
            model,
            year,
            mileage,
            last_oil_change_at,
            last_service_at,
            last_detailing_at,
            is_primary
        )
        values (
            v_user_id,
            p_plate_number,
            p_brand,
            p_model,
            p_year,
            coalesce(p_mileage, 0),
            p_last_oil_change_at,
            p_last_service_at,
            p_last_detailing_at,
            coalesce(p_is_primary, false)
        )
        returning * into v_vehicle;
    else
        update public.vehicles
           set plate_number = coalesce(p_plate_number, plate_number),
               brand = coalesce(p_brand, brand),
               model = coalesce(p_model, model),
               year = coalesce(p_year, year),
               mileage = coalesce(p_mileage, mileage),
               last_oil_change_at = coalesce(p_last_oil_change_at, last_oil_change_at),
               last_service_at = coalesce(p_last_service_at, last_service_at),
               last_detailing_at = coalesce(p_last_detailing_at, last_detailing_at),
               is_primary = coalesce(p_is_primary, is_primary),
               updated_at = timezone('utc', now())
         where id = p_vehicle_id
           and customer_id = v_user_id
         returning * into v_vehicle;

        if not found then
            raise exception 'Vehicle not found for current user';
        end if;
    end if;

    return v_vehicle;
end;
$$;

create or replace function public.generate_recommendations(
    p_customer_id uuid default null
)
returns setof public.service_recommendations
language plpgsql
security definer
set search_path = public
as $$
declare
    v_customer_id uuid;
    v_vehicle record;
    v_due_date date;
    v_recent_completed integer;
begin
    v_customer_id := coalesce(p_customer_id, auth.uid());

    if v_customer_id is null then
        raise exception 'Authentication required';
    end if;

    if p_customer_id is not null and p_customer_id <> auth.uid() and not public.is_staff() then
        raise exception 'Access denied';
    end if;

    delete from public.service_recommendations
     where customer_id = v_customer_id
       and source = 'rule'
       and status = 'open';

    for v_vehicle in
        select *
          from public.vehicles
         where customer_id = v_customer_id
    loop
        if v_vehicle.last_oil_change_at is null or v_vehicle.last_oil_change_at <= current_date - interval '180 days' then
            v_due_date := coalesce(v_vehicle.last_oil_change_at + interval '180 days', current_date)::date;
            insert into public.service_recommendations (
                customer_id,
                vehicle_id,
                recommendation_kind,
                title,
                message,
                score,
                due_at
            )
            values (
                v_customer_id,
                v_vehicle.id,
                'oil_change',
                'Check oil change',
                'Offer an oil change for ' || v_vehicle.brand || ' ' || v_vehicle.model || '.',
                case when v_vehicle.last_oil_change_at is null then 80 else 72 end,
                v_due_date
            );
        end if;

        if v_vehicle.last_service_at is null or v_vehicle.last_service_at <= current_date - interval '365 days' then
            v_due_date := coalesce(v_vehicle.last_service_at + interval '365 days', current_date)::date;
            insert into public.service_recommendations (
                customer_id,
                vehicle_id,
                recommendation_kind,
                title,
                message,
                score,
                due_at
            )
            values (
                v_customer_id,
                v_vehicle.id,
                'maintenance',
                'Check maintenance visit',
                'Offer maintenance service for ' || v_vehicle.brand || ' ' || v_vehicle.model || '.',
                case when v_vehicle.last_service_at is null then 75 else 68 end,
                v_due_date
            );
        end if;

        select count(*)
          into v_recent_completed
          from public.bookings b
         where b.customer_id = v_customer_id
           and b.vehicle_id = v_vehicle.id
           and b.status = 'completed'
           and b.slot_start >= timezone('utc', now()) - interval '180 days';

        if v_vehicle.last_detailing_at is null
           or v_vehicle.last_detailing_at <= current_date - interval '120 days'
           or v_recent_completed >= 4 then
            v_due_date := coalesce(v_vehicle.last_detailing_at + interval '120 days', current_date)::date;
            insert into public.service_recommendations (
                customer_id,
                vehicle_id,
                recommendation_kind,
                title,
                message,
                score,
                due_at
            )
            values (
                v_customer_id,
                v_vehicle.id,
                'detailing',
                'Offer detailing',
                'Offer detailing for ' || v_vehicle.brand || ' ' || v_vehicle.model || '.',
                case when v_recent_completed >= 4 then 70 else 62 end,
                v_due_date
            );
        end if;
    end loop;

    return query
    select *
      from public.service_recommendations
     where customer_id = v_customer_id
     order by score desc, created_at desc;
end;
$$;

create or replace function public.refresh_service_recommendations()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
    v_profile record;
    v_counter integer := 0;
begin
    for v_profile in
        select id
          from public.profiles
         where role = 'customer'
    loop
        perform public.generate_recommendations(v_profile.id);
        v_counter := v_counter + 1;
    end loop;

    return v_counter;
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
     where status in ('booked', 'confirmed')
       and b.location_id = l.id
       and slot_start >= timezone('utc', now())
       and slot_start <= timezone('utc', now()) + make_interval(mins => coalesce(p_window_minutes, l.queue_invite_window_minutes, 15))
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

create or replace function public.get_due_marketing_followups()
returns table (
    recommendation_id uuid,
    customer_id uuid,
    customer_name text,
    phone text,
    vehicle_id uuid,
    recommendation_kind public.recommendation_kind,
    title text,
    message text,
    score integer
)
language sql
security definer
set search_path = public
as $$
    select
        sr.id as recommendation_id,
        sr.customer_id,
        p.full_name as customer_name,
        p.phone,
        sr.vehicle_id,
        sr.recommendation_kind,
        sr.title,
        sr.message,
        sr.score
    from public.service_recommendations sr
    join public.profiles p on p.id = sr.customer_id
    where sr.status = 'open'
      and p.marketing_consent = true
      and p.whatsapp_service_consent = true
      and (
            sr.last_sent_at is null
            or sr.last_sent_at < timezone('utc', now()) - interval '30 days'
      )
    order by sr.score desc, sr.created_at asc;
$$;

create or replace function public.log_notification(
    p_booking_id uuid,
    p_customer_id uuid,
    p_template_key text,
    p_channel public.notification_channel,
    p_status public.notification_status,
    p_provider_message_id text default null,
    p_payload jsonb default '{}'::jsonb,
    p_error_text text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
    v_template_id uuid;
    v_id uuid;
begin
    select id into v_template_id
      from public.notification_templates
     where template_key = p_template_key;

    insert into public.notification_logs (
        booking_id,
        customer_id,
        template_id,
        channel,
        status,
        provider_message_id,
        payload,
        error_text,
        delivered_at
    )
    values (
        p_booking_id,
        p_customer_id,
        v_template_id,
        p_channel,
        p_status,
        p_provider_message_id,
        p_payload,
        p_error_text,
        case when p_status in ('delivered', 'read') then timezone('utc', now()) else null end
    )
    returning id into v_id;

    return v_id;
end;
$$;

create or replace function public.record_notification_status(
    p_provider_message_id text,
    p_status public.notification_status,
    p_payload jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    update public.notification_logs
       set status = p_status,
           payload = coalesce(payload, '{}'::jsonb) || p_payload,
           delivered_at = case when p_status in ('delivered', 'read') then timezone('utc', now()) else delivered_at end,
           updated_at = timezone('utc', now())
     where provider_message_id = p_provider_message_id;
end;
$$;

create or replace function public.mark_recommendation_sent(
    p_recommendation_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    update public.service_recommendations
       set last_sent_at = timezone('utc', now()),
           updated_at = timezone('utc', now())
     where id = p_recommendation_id;
end;
$$;

create or replace function public.audit_booking_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
    v_changed_by uuid;
begin
    v_changed_by := auth.uid();
    if v_changed_by is null then
        v_changed_by := new.customer_id;
    end if;

    if tg_op = 'INSERT' then
        insert into public.booking_status_events (booking_id, status, changed_by)
        values (new.id, new.status, v_changed_by);
    elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
        insert into public.booking_status_events (booking_id, status, changed_by)
        values (new.id, new.status, v_changed_by);
    end if;

    return new;
end;
$$;

drop trigger if exists trg_profiles_set_updated_at on public.profiles;
create trigger trg_profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_locations_set_updated_at on public.locations;
create trigger trg_locations_set_updated_at
before update on public.locations
for each row execute function public.set_updated_at();

drop trigger if exists trg_wash_bays_set_updated_at on public.wash_bays;
create trigger trg_wash_bays_set_updated_at
before update on public.wash_bays
for each row execute function public.set_updated_at();

drop trigger if exists trg_services_set_updated_at on public.services;
create trigger trg_services_set_updated_at
before update on public.services
for each row execute function public.set_updated_at();

drop trigger if exists trg_business_hours_set_updated_at on public.business_hours;
create trigger trg_business_hours_set_updated_at
before update on public.business_hours
for each row execute function public.set_updated_at();

drop trigger if exists trg_vehicles_set_updated_at on public.vehicles;
create trigger trg_vehicles_set_updated_at
before update on public.vehicles
for each row execute function public.set_updated_at();

drop trigger if exists trg_bookings_set_updated_at on public.bookings;
create trigger trg_bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

drop trigger if exists trg_notification_templates_set_updated_at on public.notification_templates;
create trigger trg_notification_templates_set_updated_at
before update on public.notification_templates
for each row execute function public.set_updated_at();

drop trigger if exists trg_notification_logs_set_updated_at on public.notification_logs;
create trigger trg_notification_logs_set_updated_at
before update on public.notification_logs
for each row execute function public.set_updated_at();

drop trigger if exists trg_service_recommendations_set_updated_at on public.service_recommendations;
create trigger trg_service_recommendations_set_updated_at
before update on public.service_recommendations
for each row execute function public.set_updated_at();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

drop trigger if exists trg_bookings_audit_status on public.bookings;
create trigger trg_bookings_audit_status
after insert or update of status on public.bookings
for each row execute function public.audit_booking_status();

alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.wash_bays enable row level security;
alter table public.services enable row level security;
alter table public.business_hours enable row level security;
alter table public.vehicles enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_status_events enable row level security;
alter table public.notification_templates enable row level security;
alter table public.notification_logs enable row level security;
alter table public.service_recommendations enable row level security;

drop policy if exists profiles_select_policy on public.profiles;
create policy profiles_select_policy
on public.profiles for select
using (id = auth.uid() or public.is_staff());

drop policy if exists profiles_update_policy on public.profiles;
create policy profiles_update_policy
on public.profiles for update
using (id = auth.uid() or public.current_user_role() = 'admin')
with check (id = auth.uid() or public.current_user_role() = 'admin');

drop policy if exists locations_public_select on public.locations;
create policy locations_public_select
on public.locations for select
using (true);

drop policy if exists locations_admin_write on public.locations;
create policy locations_admin_write
on public.locations for all
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

drop policy if exists wash_bays_public_select on public.wash_bays;
create policy wash_bays_public_select
on public.wash_bays for select
using (true);

drop policy if exists wash_bays_admin_write on public.wash_bays;
create policy wash_bays_admin_write
on public.wash_bays for all
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

drop policy if exists services_public_select on public.services;
create policy services_public_select
on public.services for select
using (is_active = true or public.is_staff());

drop policy if exists services_admin_write on public.services;
create policy services_admin_write
on public.services for all
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

drop policy if exists business_hours_public_select on public.business_hours;
create policy business_hours_public_select
on public.business_hours for select
using (true);

drop policy if exists business_hours_admin_write on public.business_hours;
create policy business_hours_admin_write
on public.business_hours for all
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

drop policy if exists vehicles_select_policy on public.vehicles;
create policy vehicles_select_policy
on public.vehicles for select
using (customer_id = auth.uid() or public.is_staff());

drop policy if exists vehicles_insert_policy on public.vehicles;
create policy vehicles_insert_policy
on public.vehicles for insert
with check (customer_id = auth.uid() or public.is_staff());

drop policy if exists vehicles_update_policy on public.vehicles;
create policy vehicles_update_policy
on public.vehicles for update
using (customer_id = auth.uid() or public.is_staff())
with check (customer_id = auth.uid() or public.is_staff());

drop policy if exists vehicles_delete_policy on public.vehicles;
create policy vehicles_delete_policy
on public.vehicles for delete
using (customer_id = auth.uid() or public.current_user_role() = 'admin');

drop policy if exists bookings_select_policy on public.bookings;
create policy bookings_select_policy
on public.bookings for select
using (customer_id = auth.uid() or public.is_staff());

drop policy if exists bookings_update_policy on public.bookings;
create policy bookings_update_policy
on public.bookings for update
using (public.is_staff())
with check (public.is_staff());

drop policy if exists booking_events_select_policy on public.booking_status_events;
create policy booking_events_select_policy
on public.booking_status_events for select
using (
    exists (
        select 1
          from public.bookings b
         where b.id = booking_id
           and (b.customer_id = auth.uid() or public.is_staff())
    )
);

drop policy if exists notification_templates_staff_select on public.notification_templates;
create policy notification_templates_staff_select
on public.notification_templates for select
using (public.is_staff());

drop policy if exists notification_templates_admin_write on public.notification_templates;
create policy notification_templates_admin_write
on public.notification_templates for all
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

drop policy if exists notification_logs_select_policy on public.notification_logs;
create policy notification_logs_select_policy
on public.notification_logs for select
using (customer_id = auth.uid() or public.is_staff());

drop policy if exists service_recommendations_select_policy on public.service_recommendations;
create policy service_recommendations_select_policy
on public.service_recommendations for select
using (customer_id = auth.uid() or public.is_staff());

grant usage on schema public to anon, authenticated, service_role;
grant select on public.locations, public.wash_bays, public.services, public.business_hours to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.vehicles to authenticated;
grant select, update on public.bookings to authenticated;
grant select on public.booking_status_events, public.notification_logs, public.service_recommendations to authenticated;
grant execute on function public.get_available_slots(uuid, uuid, date) to anon, authenticated;
grant execute on function public.create_booking(uuid, uuid, uuid, timestamptz, text) to authenticated;
grant execute on function public.create_booking(uuid, uuid, uuid, timestamptz, text, boolean, numeric) to authenticated;
grant execute on function public.update_booking_status(uuid, public.booking_status, text) to authenticated, service_role;
grant execute on function public.upsert_vehicle(uuid, text, text, text, integer, integer, date, date, date, boolean) to authenticated;
grant execute on function public.generate_recommendations(uuid) to authenticated;
grant execute on function public.refresh_service_recommendations() to service_role;
grant execute on function public.mark_invite_ready_bookings(integer, uuid) to authenticated, service_role;
grant execute on function public.get_operator_queue(date, uuid) to authenticated;
grant execute on function public.get_due_marketing_followups() to service_role;
grant execute on function public.log_notification(uuid, uuid, text, public.notification_channel, public.notification_status, text, jsonb, text) to service_role;
grant execute on function public.record_notification_status(text, public.notification_status, jsonb) to service_role;
grant execute on function public.mark_recommendation_sent(uuid) to service_role;

commit;
