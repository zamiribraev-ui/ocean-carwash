# Car Wash Queue Starter

This folder contains a starter kit for the `Ocean Carwash` web product based on `Lovable + Supabase + direct Twilio WhatsApp`.

It does not replace the existing `SUZY` desktop app. The goal is to keep the current repo intact while giving you a ready-to-use low-code implementation package for a different product.

This repository is intentionally separate from `SUZY` and should be opened from its own project root folder (`car-wash-queue/`), not from the `SUZY` workspace.

## Current Situation

As of `March 30, 2026`, the published Lovable project already exists:

- Public app: `https://ocean-carwash.lovable.app/`
- Lovable project: `https://lovable.dev/projects/22b4f472-9e84-4664-8934-d9c2f7078358`

The published site is live under the `ocean-carwash.lovable.app` domain, and the UI shell is already broad:

- public pages
- booking flow
- customer area
- operator queue
- admin area

The main gap is no longer page generation. The main gap is route-by-route auditing and wiring the already-published `Ocean Carwash` UI to real `Supabase` data and direct `Twilio WhatsApp` automation.

## What Is Included

- `supabase/` - schema, RLS, RPC functions, seed data, and Edge Functions for direct WhatsApp sending and delivery callbacks.
- `n8n/` - legacy optional workflow blueprints kept only as a fallback reference.
- `lovable/` - prompts for the initial Lovable scaffold and for wiring the existing live project.
- `deploy/` - legacy `n8n` VPS starter files kept only as an optional fallback.
- `docs/` - setup notes, live status, and current launch scope.

## Current Launch Scope

The current target is a first real queue launch, not the full original vision.

Core scope now:

- booking works against the real database
- operator queue reads real bookings
- system marks bookings that are ready to be invited
- operator clicks one button to send a WhatsApp invite
- `Supabase Edge Function + Twilio WhatsApp` deliver and log the invite
- booking status moves to `invited` on success
- `FastTrack` is a paid booking add-on with queue priority, not the product brand

Not in the current must-have scope:

- marketing follow-ups
- daily recommendation campaigns
- full messaging automation suite
- extra product expansion beyond the working queue flow

See:

- `docs/current_launch_scope.md`
- `docs/live_status.md`
- `docs/setup.md`

## Recommended Build Flow

1. Keep the existing Lovable project as the primary UI.
2. Audit the published routes first and record which are already live, placeholder-only, or broken.
3. Connect that project to the target Supabase project.
4. Run `supabase/migrations/20260327_001_initial_schema.sql`.
5. Run `supabase/migrations/20260330_002_ocean_carwash_fasttrack.sql` on the already-created project.
6. Run `supabase/seed/001_seed.sql`.
7. Deploy the Edge Functions:
   - `supabase/functions/send-queue-invite/index.ts`
   - `supabase/functions/twilio-status-callback/index.ts`
8. Use `lovable/live_project_wiring_prompt.md` for the route audit and `lovable/refinement_prompts.md` for targeted wiring passes.

## Core Product Shape

- One location in v1, but the data model supports more later.
- Public pages: landing, services, booking, login, profile, vehicles, my bookings.
- Staff pages: operator queue, booking detail, admin settings, services, schedule, templates.
- Queue logic and booking state stay in Supabase.
- Messaging for the current phase is only `queue invite` via WhatsApp.
- The operator remains in control of when the invite is sent.
- `FastTrack` is an add-on selected during booking and stored on the booking record with a surcharge.

## Important Runtime Secrets

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM`
- `TWILIO_STATUS_CALLBACK_URL`
- `TWILIO_STATUS_CALLBACK_TOKEN`

## Notes

- The current product brand is `Ocean Carwash`.
- The current published Lovable host is `https://ocean-carwash.lovable.app/`.
- The previous `fasttrack-wash-app.lovable.app` host should no longer be treated as the main source of truth.
- `n8n` is no longer part of the v1 runtime path.
- The current automation priority is only the operator-triggered WhatsApp invite flow.
- Recommendation and follow-up features can stay in the schema and UI shell, but they should not block the first queue launch.
