# Setup Guide

## 1. Use The Existing Lovable Project

Use the existing published Lovable project instead of starting over:

- Lovable project: `https://lovable.dev/projects/22b4f472-9e84-4664-8934-d9c2f7078358`
- Public app: `https://ocean-carwash.lovable.app/`

For the current phase, the goal is not to regenerate the UI. The goal is to audit the already-published routes, connect the existing UI to live `Supabase` data, and make the queue invite flow work end to end.

## 1.5. Audit The Published Routes First

Before editing prompts or wiring data, walk the current published routes and mark each as one of:

- already connected to live data
- UI shell with placeholders
- missing or broken

Use the checklist in `docs/route_audit_checklist.md`.

## 2. Create The Required Cloud Services

1. Create or select the target Supabase project.
2. Connect the existing Lovable project to that Supabase project.
3. Set up `Twilio WhatsApp` credentials for the direct invite flow.

## 3. Apply The Database Contract

For a fresh project run these files in Supabase SQL editor in order:

1. `supabase/migrations/20260327_001_initial_schema.sql`
2. `supabase/seed/001_seed.sql`

For the already-created `OceanAutowash` project, also run:

3. `supabase/migrations/20260330_002_ocean_carwash_fasttrack.sql`

## 4. Configure Supabase Auth

- Enable phone auth in Supabase Auth.
- Configure your SMS provider for OTP delivery.
- Set the site URL and redirect URLs for Lovable.

## 5. Bootstrap Roles

When the first internal users sign in, promote them manually in Supabase:

```sql
update public.profiles
set role = 'admin'
where phone = '+77000000000';
```

Use the same pattern to promote operators:

```sql
update public.profiles
set role = 'operator'
where phone = '+77000000001';
```

## 6. Deploy The Edge Functions

Deploy:

- `supabase/functions/send-queue-invite`
- `supabase/functions/twilio-status-callback`

Required secrets for `send-queue-invite`:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM`
- `TWILIO_STATUS_CALLBACK_URL`

Required secrets for `twilio-status-callback`:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TWILIO_STATUS_CALLBACK_TOKEN`

## 7. Configure Twilio WhatsApp

- Point the WhatsApp sender to your approved sender.
- Set the status callback URL to the deployed `twilio-status-callback` function, for example:

```text
https://<project-ref>.supabase.co/functions/v1/twilio-status-callback?token=YOUR_TOKEN
```

Current invite model:

- the system decides which bookings are ready
- the operator sees them in `Готовы к приглашению`
- the operator clicks one button
- the system sends and logs the WhatsApp invite automatically

This is intentionally not a fully automatic invite timer yet.

## 8. Use The Lovable Prompts

1. Keep the existing project.
2. Use `lovable/live_project_wiring_prompt.md` to run the route audit and focus the first pass.
3. Use `lovable/refinement_prompts.md` to wire the audited queue, booking detail, customer, and admin pages.
4. Sync the generated code to GitHub.

## 9. Connect The Custom Domain

- Point `app.your-domain.com` to Lovable.
- Update Supabase redirect URLs after DNS is live.
- If you use a custom callback URL later, update `TWILIO_STATUS_CALLBACK_URL` accordingly.

## 10. Legacy Optional n8n

The repo still contains legacy `n8n` workflow examples and a VPS starter under `deploy/`, but `n8n` is no longer part of the v1 runtime path. Do not block launch on it.
