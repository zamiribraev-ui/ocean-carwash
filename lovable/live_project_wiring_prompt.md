# Ocean Carwash: Prompt 1

Connect this existing Ocean Carwash Lovable project to the existing Supabase project with ref `qmavsvktzozfstizhgig`.

Important:
- Do not create a new database.
- Do not generate a parallel schema.
- Use the existing Supabase schema and existing RPC/Edge Function contracts as the source of truth.
- First audit the current routes and existing frontend wiring before broad rewrites.

Audit these routes:
- `/`
- `/services`
- `/book`
- `/login`
- `/profile`
- `/vehicles`
- `/my-bookings`
- `/operator/queue`
- `/operator/booking/:id`
- `/admin/settings`
- `/admin/services`
- `/admin/schedule`
- `/admin/templates`

For each route classify:
- already wired to real data
- UI shell with placeholders
- broken due to schema mismatch

Then update the app to use these backend conventions:
- `profiles.role` instead of `user_roles`
- `customer_id` instead of `user_id`
- `slot_start` / `slot_end` instead of `starts_at` / `ends_at`
- `notification_logs` instead of `booking_messages`
- booking statuses start with `booked`, not `pending`

Do not redesign the site from scratch. Preserve the current Ocean Carwash UI and only rewire data/contracts.
