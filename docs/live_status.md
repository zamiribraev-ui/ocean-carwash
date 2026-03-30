# Live Status

## Lovable

- Project ID: `22b4f472-9e84-4664-8934-d9c2f7078358`
- Project URL: `https://lovable.dev/projects/22b4f472-9e84-4664-8934-d9c2f7078358`
- Public URL: `https://ocean-carwash.lovable.app/`
- Workspace: `Zamir's Lovable`
- Current observed state: published under the Ocean domain and suitable for route-by-route audit

## Supabase

- Project ref: `qmavsvktzozfstizhgig`
- Project name: `OceanAutowash`
- Current observed state: `ACTIVE_HEALTHY`
- Public tables for the queue flow already exist
- Edge Functions already deployed:
  - `send-queue-invite`
  - `twilio-status-callback`

## What Was Done

- Created the initial Lovable project from `lovable/initial_app_prompt.md`.
- Prepared local starter files for `Supabase`, `Lovable`, direct `Twilio WhatsApp`, and legacy `n8n` fallback material.
- Initialized local `git` in this folder.
- Connected local `git` to `https://github.com/zamiribraev-ui/ocean-carwash.git`.
- Verified that the published app already exposes the intended route map:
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

## What Was Observed In The Live Build

- The current published app is no longer just a blank scaffold.
- The UI shell for public, customer, operator, and admin areas already exists.
- The operator flow already includes:
  - queue grouping
  - booking detail
  - `WhatsApp` invite button
- However, many actions in the bundled frontend still appear to be placeholder handlers, which means the main remaining work is live data wiring rather than page creation.
- The live app is already published under the `Ocean` domain, so the next frontend step is route audit plus targeted wiring, not project recovery.
- Direct Lovable metadata inspection is currently blocked by an expired connector token, so route truth should be taken from the published app and the editor itself.
- Cloud Supabase is already partially deployed, so reconciliation must be patch-first rather than rebuild-first.

## Immediate Next Actions

1. Treat local + `GitHub` as the canonical project history.
2. Snapshot the current Lovable code into a temporary `lovable-snapshot` branch or folder.
3. Audit the published routes and record which are real, placeholder-only, or broken.
4. Reconcile the existing Supabase project with `supabase/verification/001_cloud_contract_check.sql`.
5. Add a forward-only patch migration only if the cloud diff proves something is missing.
6. Redeploy Edge Functions from local if the deployed code differs.
7. Configure Twilio WhatsApp for queue invites and delivery callbacks.

## Notes

- This folder is now a standalone local project workspace.
- `GitHub` remote is configured and currently matches local `main`.
- The current launch priority is the working queue flow, not the full messaging or CRM vision.
- The queue invite model is fixed as operator-triggered one-click WhatsApp, not full auto-send.
- `n8n` is no longer part of the v1 runtime path.
- The main unknown is now the real readiness of each published route, not whether the project is published at all.
- The local repo is the source of truth for schema, RLS, RPCs, Edge Functions, and deployment docs.
