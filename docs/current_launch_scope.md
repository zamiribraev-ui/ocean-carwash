# Current Launch Scope

## Goal

The current goal is to turn the already published `Lovable` UI into a real working queue product for `Ocean Carwash`.

This is no longer a greenfield scaffold stage. The public app already exists:

- `https://ocean-carwash.lovable.app/`

The immediate implementation focus is:

- real booking creation
- real operator queue
- one-click WhatsApp queue invite
- basic admin management
- `FastTrack` as a paid booking add-on with queue priority

The working rule for this scope is:

- local repo + `GitHub` are canonical
- Lovable is a UI source/editor only
- backend contract changes must follow local `supabase/` artifacts

## What Is In Scope Now

- Public pages stay as they are, but the product brand is `Ocean Carwash`.
- Booking must create real records in `Supabase`.
- Booking must support a paid `FastTrack` add-on and persist it on the booking.
- Operator queue must read real bookings and surface records that are ready to invite.
- Operator booking detail must allow:
  - status changes
  - one-click `WhatsApp` invite
  - viewing message history
  - seeing whether the booking includes `FastTrack`
- Admin pages must work for:
  - services
  - schedule
  - wash bays
  - basic settings
- `queue invite` automation must work through:
  - `Supabase Edge Function`
  - `Twilio WhatsApp`

## Queue Invite Model

The queue invite flow is intentionally semi-automatic:

1. The system decides which bookings are ready.
2. The operator sees them in `Готовы к приглашению`.
3. The operator clicks one button to send the invite.
4. The system sends the WhatsApp message automatically through `Twilio`.
5. The result is logged in `notification_logs`.
6. The booking status moves to `invited` on success.

This means:

- the admin does not write to customers manually in a personal WhatsApp chat
- the system does not yet auto-send messages without operator confirmation
- `FastTrack` bookings are highlighted and prioritized in the queue

## What Is Not Required For This Launch

- marketing follow-ups
- daily recommendation campaigns
- full CRM automation
- additional messaging channels
- fully automatic invite timers without a human in the loop
- `n8n` in the runtime path

## Why This Scope

This keeps the first live launch practical:

- the UI already exists
- the queue invite is a real core feature
- operator confirmation reduces bad sends
- direct `Supabase -> Twilio` automation keeps the stack narrow enough to launch
