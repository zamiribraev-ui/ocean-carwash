# Legacy n8n Workflows

This folder now contains legacy workflow blueprints only.

## Current v1 Decision

`Ocean Carwash` v1 does **not** use `n8n` in the runtime path.

The active architecture is:

- `Lovable` for the UI
- `Supabase` for database, auth, RPC, and Edge Functions
- direct `Twilio WhatsApp` from `Supabase Edge Functions`

## Why The Files Still Exist

These workflows are kept only as fallback or future reference if the product later needs:

- multi-step automation chains
- additional messaging channels
- more complex retries and branching
- follow-up campaigns outside the critical v1 queue flow

## Legacy Files

- `send_queue_invite.json`
- `message_status_callback.json`
- `daily_service_followups.json`

Do not block the current launch on importing or hosting them.
