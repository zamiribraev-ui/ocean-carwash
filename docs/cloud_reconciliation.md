# Cloud Reconciliation

## Target Cloud State

- Lovable project: `22b4f472-9e84-4664-8934-d9c2f7078358`
- Supabase project ref: `qmavsvktzozfstizhgig`
- Supabase project name: `OceanAutowash`

## Observed On March 30, 2026

- Supabase project status: `ACTIVE_HEALTHY`
- Expected public tables already exist
- Edge Functions `send-queue-invite` and `twilio-status-callback` are already deployed
- Migration history in cloud does not mirror local filenames exactly, so replaying local bootstrap SQL blindly is unsafe

## Safe Reconciliation Procedure

1. Run the read-only checks in `supabase/verification/001_cloud_contract_check.sql`.
2. Compare the results to local `supabase/migrations/` and `supabase/functions/`.
3. If the cloud project is missing fields, functions, grants, or templates, add a new forward-only patch migration.
4. If the cloud Edge Functions differ from local, redeploy the local copies.
5. Do not create a replacement project and do not rewrite migration history.

## What Must Match Local

- `profiles.role`
- `customer_id`
- `slot_start` and `slot_end`
- `notification_logs`
- booking statuses beginning with `booked`
- Edge Functions `send-queue-invite` and `twilio-status-callback`

## Secrets To Verify

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM`
- `TWILIO_STATUS_CALLBACK_URL`
- `TWILIO_STATUS_CALLBACK_TOKEN`
