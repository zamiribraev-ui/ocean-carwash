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
        'Кузов-салон — Легковые',
        'kuzov-salon-legkovye',
        'Наружная мойка кузова и быстрая уборка салона в одном визите.',
        'wash',
        60,
        4500
    ),
    (
        '32222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111',
        'Кузов — Легковые',
        'kuzov-legkovye',
        'Мойка кузова с пеной, ополаскиванием и сушкой.',
        'wash',
        30,
        2700
    ),
    (
        '33333333-3333-3333-3333-333333333333',
        '11111111-1111-1111-1111-111111111111',
        'Салон — Легковые',
        'salon-legkovye',
        'Уборка салона, ковриков и основных зон контакта.',
        'wash',
        45,
        2200
    ),
    (
        '34444444-4444-4444-4444-444444444444',
        '11111111-1111-1111-1111-111111111111',
        'Комплексная мойка (КМ) — Легковые',
        'km-legkovye',
        'Полный визит с акцентом на глубокую чистоту кузова и салона.',
        'wash',
        90,
        10000
    ),
    (
        '35555555-5555-5555-5555-555555555555',
        '11111111-1111-1111-1111-111111111111',
        'Кузов-салон — Кроссовер',
        'kuzov-salon-crossover',
        'Наружная мойка кузова и быстрая уборка салона в одном визите.',
        'wash',
        60,
        5000
    ),
    (
        '36666666-6666-6666-6666-666666666666',
        '11111111-1111-1111-1111-111111111111',
        'Кузов — Кроссовер',
        'kuzov-crossover',
        'Мойка кузова с пеной, ополаскиванием и сушкой.',
        'wash',
        30,
        3000
    ),
    (
        '37777777-7777-7777-7777-777777777777',
        '11111111-1111-1111-1111-111111111111',
        'Салон — Кроссовер',
        'salon-crossover',
        'Уборка салона, ковриков и основных зон контакта.',
        'wash',
        45,
        2500
    ),
    (
        '38888888-8888-8888-8888-888888888888',
        '11111111-1111-1111-1111-111111111111',
        'Комплексная мойка (КМ) — Кроссовер',
        'km-crossover',
        'Полный визит с акцентом на глубокую чистоту кузова и салона.',
        'wash',
        90,
        11000
    ),
    (
        '39999999-9999-9999-9999-999999999999',
        '11111111-1111-1111-1111-111111111111',
        'Кузов-салон — Джип',
        'kuzov-salon-suv',
        'Наружная мойка кузова и быстрая уборка салона в одном визите.',
        'wash',
        60,
        6000
    ),
    (
        '3aaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        '11111111-1111-1111-1111-111111111111',
        'Кузов — Джип',
        'kuzov-suv',
        'Мойка кузова с пеной, ополаскиванием и сушкой.',
        'wash',
        30,
        4000
    ),
    (
        '3bbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        '11111111-1111-1111-1111-111111111111',
        'Салон — Джип',
        'salon-suv',
        'Уборка салона, ковриков и основных зон контакта.',
        'wash',
        45,
        3000
    ),
    (
        '3ccccccc-cccc-cccc-cccc-cccccccccccc',
        '11111111-1111-1111-1111-111111111111',
        'Комплексная мойка (КМ) — Джип',
        'km-suv',
        'Полный визит с акцентом на глубокую чистоту кузова и салона.',
        'wash',
        90,
        12000
    ),
    (
        '3ddddddd-dddd-dddd-dddd-dddddddddddd',
        '11111111-1111-1111-1111-111111111111',
        'Кузов-салон — Крупный джип',
        'kuzov-salon-large-suv',
        'Наружная мойка кузова и быстрая уборка салона в одном визите.',
        'wash',
        60,
        6500
    ),
    (
        '3eeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
        '11111111-1111-1111-1111-111111111111',
        'Кузов — Крупный джип',
        'kuzov-large-suv',
        'Мойка кузова с пеной, ополаскиванием и сушкой.',
        'wash',
        30,
        4500
    ),
    (
        '3fffffff-ffff-ffff-ffff-ffffffffffff',
        '11111111-1111-1111-1111-111111111111',
        'Салон — Крупный джип',
        'salon-large-suv',
        'Уборка салона, ковриков и основных зон контакта.',
        'wash',
        45,
        2500
    ),
    (
        '41111111-1111-1111-1111-111111111111',
        '11111111-1111-1111-1111-111111111111',
        'Комплексная мойка (КМ) — Крупный джип',
        'km-large-suv',
        'Полный визит с акцентом на глубокую чистоту кузова и салона.',
        'wash',
        90,
        13000
    ),
    (
        '42222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111',
        'Кузов-салон — Минивэн',
        'kuzov-salon-minivan',
        'Наружная мойка кузова и быстрая уборка салона в одном визите.',
        'wash',
        60,
        7500
    ),
    (
        '43333333-3333-3333-3333-333333333333',
        '11111111-1111-1111-1111-111111111111',
        'Кузов — Минивэн',
        'kuzov-minivan',
        'Мойка кузова с пеной, ополаскиванием и сушкой.',
        'wash',
        30,
        5000
    ),
    (
        '44444444-4444-4444-4444-444444444444',
        '11111111-1111-1111-1111-111111111111',
        'Салон — Минивэн',
        'salon-minivan',
        'Уборка салона, ковриков и основных зон контакта.',
        'wash',
        45,
        3000
    ),
    (
        '45555555-5555-5555-5555-555555555555',
        '11111111-1111-1111-1111-111111111111',
        'Комплексная мойка (КМ) — Минивэн',
        'km-minivan',
        'Полный визит с акцентом на глубокую чистоту кузова и салона.',
        'wash',
        90,
        15000
    )
on conflict (id) do update
set
    location_id = excluded.location_id,
    name = excluded.name,
    slug = excluded.slug,
    description = excluded.description,
    service_type = excluded.service_type,
    duration_minutes = excluded.duration_minutes,
    price = excluded.price,
    is_active = true,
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
