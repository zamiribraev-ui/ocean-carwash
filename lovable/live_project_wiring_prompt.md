Update the existing Ocean Carwash project instead of rebuilding the UI.

Context:
- The published app already exists at https://ocean-carwash.lovable.app/
- The main routes already exist
- The main problem is that many actions still behave like placeholders instead of live data flows
- Rebrand the product from `FastTrack Wash` to `Ocean Carwash`
- `FastTrack` is a booking add-on with queue priority, not the product name

Current implementation priority:
- audit the already-published routes before broad rewrites
- make the existing UI work against real Supabase data
- keep queue invite as the only required automation in this phase
- keep the runtime architecture `Lovable + Supabase + direct Twilio WhatsApp`
- do not expand the product scope

Do not add:
- new major routes
- new product modules
- marketing automation
- recommendation campaigns
- extra messaging channels
- automatic invite timers without operator confirmation

Priority tasks:

0. Route audit
- Walk these routes first:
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
- For each route, classify it as:
  - live data
  - placeholder shell
  - broken or missing
- After the audit, prioritize edits only where the route is placeholder or broken.

1. Booking flow
- Wire `/book` to real Supabase data
- Load real services and available slots
- Create a real booking in the database
- Support `FastTrack` as an optional paid add-on
- Pass the `FastTrack` selection to RPC `create_booking`
- Handle slot race conditions with a friendly error

2. Operator queue
- Wire `/operator/queue` to real queue data
- Call the queue-ready logic before loading the queue
- Show a clear `Готовы к приглашению` block
- Highlight `FastTrack` bookings
- Keep the rest of today bookings visible below

3. Booking detail
- Wire `/operator/booking/:id` to the real booking
- Show customer, phone, vehicle, service, time, notes, notification history, and `FastTrack` status
- Allow status changes through the real RPC/function contract
- Keep the `WhatsApp-приглашение` button

4. Queue invite
- The invite must remain operator-triggered, not fully automatic
- On click, call the Supabase Edge Function `send-queue-invite` with `{ bookingId }`
- After success, refresh the booking and queue state
- Show clear success and failure feedback

5. Admin area
- Wire `/admin/services`, `/admin/schedule`, `/admin/settings`, and `/admin/templates` to real data
- On `/admin/settings`, surface the queue invite window and the default `FastTrack` surcharge
- Keep the admin area practical and operational

Important product rule:
- The customer should be invited when their queue window approaches
- The system decides who is ready
- The operator confirms the send with one click
- The actual WhatsApp message is sent automatically through backend automation
- `FastTrack` bookings have queue priority and should be visually distinct

After editing, report:
- the audit result for each route
- which existing routes are now wired to live data
- which actions still remain placeholders
- whether the queue invite flow now calls `send-queue-invite`
