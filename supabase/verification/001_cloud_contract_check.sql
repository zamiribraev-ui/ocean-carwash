-- Read-only verification queries for comparing the current cloud project
-- against the local Ocean Carwash contract before applying any patch migration.

select
  current_database() as database_name,
  current_schema() as schema_name,
  now() as checked_at;

select
  table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

select
  table_name,
  column_name,
  data_type,
  udt_name,
  is_nullable,
  column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'profiles',
    'locations',
    'wash_bays',
    'services',
    'business_hours',
    'vehicles',
    'bookings',
    'booking_status_events',
    'notification_templates',
    'notification_logs',
    'service_recommendations'
  )
order by table_name, ordinal_position;

select
  routine_name,
  routine_type
from information_schema.routines
where routine_schema = 'public'
  and routine_name in (
    'get_available_slots',
    'create_booking',
    'update_booking_status',
    'mark_invite_ready_bookings',
    'get_operator_queue',
    'log_notification',
    'record_notification_status'
  )
order by routine_name;

select
  template_key,
  channel,
  is_active
from public.notification_templates
order by template_key;
