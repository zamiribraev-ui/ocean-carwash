# Refinement Prompts For Lovable

## Current Priority

The current published project already contains the route shell and most of the UI.

The highest priority is no longer generating more pages. The highest priority is auditing the published routes, wiring the placeholder pages to real `Supabase` data, and making the queue invite flow work end to end.

For the current launch phase:

- keep `queue invite` automation
- keep `FastTrack` as a booking add-on, not a separate product
- do not prioritize follow-up marketing automation
- do not introduce full auto-send without operator confirmation
- do not bring `n8n` into the runtime path

## 0. Audit First

Before applying any targeted refinement prompt, check the published routes and mark each as:

- `live_data`
- `placeholder`
- `broken`

Use this audit to decide where to spend prompt budget. Do not rewrite routes that are already correctly wired.

## 1. Connect The Booking Flow

Use Supabase RPC `get_available_slots` on the booking page.

Requirements:
- When the user chooses service and date, load available slots from RPC.
- Show slots in the location timezone.
- Let the user toggle `FastTrack` and show its surcharge before submit.
- Disable submit until a vehicle and slot are selected.
- On submit call RPC `create_booking`.
- Pass `p_fasttrack_enabled` when selected.
- After successful booking redirect to `/my-bookings` and show a success state.
- Handle slot race conditions by showing a friendly message if the slot was taken.

## 2. Build The Operator Queue

Improve `/operator/queue`.

Requirements:
- On page load call RPC `mark_invite_ready_bookings`.
- Then call RPC `get_operator_queue`.
- Group results into:
  - `Готовы к приглашению`
  - `Сегодня позже`
  - `Завершенные и отмененные`
- Add quick actions for status updates.
- Add a prominent button `Пригласить в WhatsApp` that calls the Supabase Edge Function `send-queue-invite` with `{ bookingId }`.
- After a successful invite refresh the queue and show a toast.
- Visually highlight `FastTrack` bookings and place them ahead of non-`FastTrack` bookings when data arrives from RPC.
- Keep this flow operator-triggered. Do not auto-send invites on a timer from the frontend.

## 3. Build The Booking Detail View

Improve `/operator/booking/:id`.

Requirements:
- Show customer name, phone, vehicle, service, time slot, current booking status, and `FastTrack` badge if enabled.
- Show operator note and customer note.
- Show recommendation cards from `service_recommendations` for the customer.
- Show message history from `notification_logs`.
- Allow operator to update the status using RPC `update_booking_status`.
- Keep the `WhatsApp-приглашение` button and refresh the data after a successful send.

## 4. Build The Admin Area

Improve the admin pages.

Requirements:
- `/admin/services` manages active wash services, duration, price, and description.
- `/admin/schedule` manages business hours and wash bays.
- `/admin/templates` manages notification templates.
- `/admin/settings` shows the current location, queue invite window, and default `FastTrack` surcharge.
- Use forms and tables with inline success/error feedback.

## 5. Polish The Customer Area

Improve `/profile`, `/vehicles`, and `/my-bookings`.

Requirements:
- `/profile` shows consents and active recommendations.
- `/vehicles` supports add/edit vehicle using RPC `upsert_vehicle`.
- `/my-bookings` shows upcoming and past bookings with status chips and whether `FastTrack` was selected.
- Add clear mobile layouts and strong empty states.
