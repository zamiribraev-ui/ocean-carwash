insert into public.locations (id, name, slug, address, timezone, queue_invite_window_minutes, fasttrack_surcharge)
values
    (
        '11111111-1111-1111-1111-111111111111',
        'Ocean Carwash Central',
        'ocean-carwash-central',
        'Main street, 1',
        'Asia/Almaty',
        15,
        3000
    )
on conflict (id) do update
set
    name = excluded.name,
    slug = excluded.slug,
    address = excluded.address,
    timezone = excluded.timezone,
    queue_invite_window_minutes = excluded.queue_invite_window_minutes,
    fasttrack_surcharge = excluded.fasttrack_surcharge,
    updated_at = timezone('utc', now());

insert into public.wash_bays (id, location_id, name, sort_order)
values
    ('21111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Bay 1', 1),
    ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Bay 2', 2)
on conflict (id) do update
set
    name = excluded.name,
    sort_order = excluded.sort_order,
    updated_at = timezone('utc', now());

insert into public.services (id, location_id, name, slug, description, service_type, duration_minutes, price)
values
    (
        '31111111-1111-1111-1111-111111111111',
        '11111111-1111-1111-1111-111111111111',
        'Express Wash',
        'express-wash',
        'Fast exterior wash with drying.',
        'wash',
        45,
        4500
    ),
    (
        '32222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111',
        'Full Wash',
        'full-wash',
        'Exterior and interior wash package.',
        'wash',
        90,
        9000
    )
on conflict (id) do update
set
    name = excluded.name,
    slug = excluded.slug,
    description = excluded.description,
    duration_minutes = excluded.duration_minutes,
    price = excluded.price,
    updated_at = timezone('utc', now());

insert into public.business_hours (location_id, weekday, open_time, close_time, slot_interval_minutes, is_closed)
values
    ('11111111-1111-1111-1111-111111111111', 0, '09:00', '20:00', 15, false),
    ('11111111-1111-1111-1111-111111111111', 1, '09:00', '20:00', 15, false),
    ('11111111-1111-1111-1111-111111111111', 2, '09:00', '20:00', 15, false),
    ('11111111-1111-1111-1111-111111111111', 3, '09:00', '20:00', 15, false),
    ('11111111-1111-1111-1111-111111111111', 4, '09:00', '20:00', 15, false),
    ('11111111-1111-1111-1111-111111111111', 5, '09:00', '20:00', 15, false),
    ('11111111-1111-1111-1111-111111111111', 6, '10:00', '18:00', 15, false)
on conflict (location_id, weekday) do update
set
    open_time = excluded.open_time,
    close_time = excluded.close_time,
    slot_interval_minutes = excluded.slot_interval_minutes,
    is_closed = excluded.is_closed,
    updated_at = timezone('utc', now());

insert into public.notification_templates (template_key, name, channel, body)
values
    (
        'queue_invite_whatsapp',
        'Queue Invite',
        'whatsapp',
        'Здравствуйте, {{customer_name}}! В Ocean Carwash скоро подходит ваша очередь на {{service_name}}. {{fasttrack_note}}Мы будем готовы принять вас примерно в {{slot_time}}. Если вы уже выезжаете, просто ответьте на это сообщение.'
    ),
    (
        'service_followup_whatsapp',
        'Service Follow-Up',
        'whatsapp',
        'Здравствуйте, {{customer_name}}! В Ocean Carwash есть рекомендация по вашему автомобилю: {{recommendation_title}}. Ответьте на это сообщение, если хотите подобрать удобное время.'
    )
on conflict (template_key) do update
set
    name = excluded.name,
    body = excluded.body,
    is_active = true,
    updated_at = timezone('utc', now());
