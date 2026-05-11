# Ocean Carwash: Lovable-Only Wiring Pack

Use the existing live Lovable frontend and the existing Supabase backend.

## Backend Source of Truth

- Supabase project ref: `qmavsvktzozfstizhgig`
- Role source: `profiles.role`
- Booking fields:
  - `customer_id`
  - `slot_start`
  - `slot_end`
  - `fasttrack_enabled`
  - `fasttrack_surcharge`
- Queue invite function:
  - `send-queue-invite`
  - request body `{ bookingId }`

## Existing RPC / Function Contracts

- `get_available_slots`
- `create_booking`
- `upsert_vehicle`
- `generate_recommendations`
- `mark_invite_ready_bookings`
- `get_operator_queue`
- `update_booking_status`
- `send-queue-invite`

## Prompt Order

1. Use [live_project_wiring_prompt.md](./live_project_wiring_prompt.md)
2. Then use Prompt 2 from [refinement_prompts.md](./refinement_prompts.md)
3. Then Prompt 3
4. Then Prompt 4
5. Then Prompt 5

## Expected Validation Checklist

- OTP login works through Supabase Auth
- `profiles.role` controls protected routes
- `/profile`, `/vehicles`, `/my-bookings` use real Supabase data
- `/services` and `/book` use real wash services and real slots
- FastTrack is an add-on, not the brand
- `/operator/queue` uses `get_operator_queue` and highlights FastTrack
- `/operator/booking/:id` uses `notification_logs`
- WhatsApp invite calls `send-queue-invite({ bookingId })`
- `/admin/settings` edits invite window and default FastTrack surcharge
- `/admin/schedule` uses `weekday`
- `/admin/templates` edits `notification_templates`
