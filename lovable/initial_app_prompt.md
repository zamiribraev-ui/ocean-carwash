Build a responsive Russian-language web app for a car wash brand called "Ocean Carwash".

Product constraints:
- Use Supabase as the backend and source of truth.
- Use Supabase Auth with phone-based OTP login.
- Do not add online payments in v1.
- One physical location in the first release, but keep the UI and data access ready for multiple locations later.
- Booking is available only for wash services.
- `FastTrack` is not the product brand. It is a paid add-on that can be selected during booking for priority service.
- Oil change, maintenance, and detailing are CRM recommendations, not online booking services in v1.
- There are 3 user roles: customer, operator, admin.

Routes to create:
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

Visual direction:
- Clean premium car care brand.
- Mobile-first.
- Strong typography, bold but minimal.
- White, graphite, deep blue, and warm metallic accent.
- Avoid generic startup SaaS look.

Public UX requirements:
- Landing page with hero, benefits, services, and CTA to book.
- Services page with wash packages and a clear explanation of the `FastTrack` add-on.
- Booking page where the customer chooses location, service, vehicle, date, available slot, and optionally enables `FastTrack`.
- Show that `FastTrack` adds an extra surcharge and gives queue priority.
- Profile page where the customer can edit name, consents, and see recommendations.
- Vehicles page where the customer can add and edit vehicles with these fields:
  - `plate_number`
  - `brand`
  - `model`
  - `year`
  - `mileage`
  - `last_oil_change_at`
  - `last_service_at`
  - `last_detailing_at`
- My bookings page with upcoming and past bookings, including whether `FastTrack` was selected.

Operator UX requirements:
- Queue page with today's bookings.
- Separate block "Готовы к приглашению" for bookings that are in `invite_ready` status or start within the queue invite window.
- `FastTrack` bookings must be visually highlighted and prioritized in the queue.
- Booking detail page with customer profile summary, vehicle summary, service, notes, message log, recommendation cards, and `FastTrack` badge if enabled.
- Operator can click a button to send a WhatsApp invite by calling the Supabase Edge Function `send-queue-invite`.
- Operator can change booking statuses with clear buttons:
  - `confirmed`
  - `arrived`
  - `in_service`
  - `completed`
  - `no_show`
  - `cancelled`

Admin UX requirements:
- Settings page for location profile, queue timing settings, and the default `FastTrack` surcharge.
- Services page for wash services and durations.
- Schedule page for business hours and wash bays.
- Templates page for notification templates.

Supabase integration requirements:
- Use tables and RPC contracts exactly as defined in the SQL starter.
- Use RPC `get_available_slots` for available booking times.
- Use RPC `create_booking` to create a booking.
- Pass `p_fasttrack_enabled` when the customer selects `FastTrack`.
- Use RPC `upsert_vehicle` to create or update a vehicle.
- Use RPC `generate_recommendations` when the profile screen loads.
- Use RPC `mark_invite_ready_bookings` before loading the operator queue.
- Use RPC `get_operator_queue` for the operator queue.
- Use RPC `update_booking_status` for operator status changes.
- Treat `send-queue-invite` as a direct Supabase-to-Twilio WhatsApp flow, not an `n8n` webhook bridge.

Auth and route guards:
- Public pages are visible to everyone.
- `/profile`, `/vehicles`, `/my-bookings` require authenticated customer access.
- `/operator/*` requires role `operator` or `admin`.
- `/admin/*` requires role `admin`.

Data access expectations:
- Read the current user's profile from `profiles`.
- Read the current user's vehicles from `vehicles`.
- Read the current user's bookings from `bookings`.
- Read recommendations from `service_recommendations`.
- Read active services from `services`.
- Read location and business hours from `locations`, `wash_bays`, and `business_hours`.

Implementation requirements:
- Use reusable layout shells for public, customer, and staff areas.
- Use clear empty states, error states, and loading states.
- Show phone-auth-first login.
- Show consent toggles in the profile:
  - `whatsapp_service_consent`
  - `marketing_consent`
- Keep all copy in Russian.
- Keep code organized and production-friendly.
