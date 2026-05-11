# Ocean Carwash: Staged Lovable Prompts

Use these prompts in order inside the existing Lovable project.

## Prompt 2: Auth, Profile, Vehicles

```text
Now wire authentication and customer account pages to the connected Supabase backend.

Requirements:
- Keep phone OTP auth with Supabase Auth.
- Resolve roles from profiles.role with values customer, operator, admin.
- Keep route guards based on profiles.role.
- /profile must read and update profiles.full_name, whatsapp_service_consent, marketing_consent.
- /profile must call generate_recommendations with p_customer_id and read service_recommendations using customer_id and status = open.
- /vehicles must read vehicles by customer_id and use the existing upsert_vehicle RPC for create/update.
- /my-bookings must read bookings by customer_id and use slot_start / slot_end.
- Show FastTrack on booking cards when fasttrack_enabled is true.
- Use Ocean Carwash branding in all text.
- Keep the UI mobile-first and preserve the current visual style.
```

## Prompt 3: Booking Flow and FastTrack

```text
Now wire the booking flow to the existing Supabase booking contract.

Requirements for /services:
- Show only bookable wash services from the real services table.
- Do not rely on sort_order if it is not present.
- Keep Ocean Carwash branding.
- Explain that FastTrack is an add-on chosen during booking, not the product name.

Requirements for /book:
- Load active locations from locations.
- Load only wash services from services where service_type = wash.
- Load customer vehicles by customer_id.
- Load slots using the existing RPC get_available_slots with:
  - p_location_id
  - p_service_id
  - p_booking_date
- Read slot_start and slot_end from the RPC response.
- Create bookings using the existing create_booking contract with:
  - p_location_id
  - p_service_id
  - p_vehicle_id
  - p_slot_start
  - p_customer_note
  - p_fasttrack_enabled
  - p_fasttrack_surcharge
- Add a FastTrack toggle on the booking screen.
- Read the default FastTrack surcharge from locations.fasttrack_surcharge.
- Booking success state must say the request was accepted/booked, not instantly operator-confirmed.
- Preserve current UI style and mobile usability.
```

## Prompt 4: Operator Queue and Booking Detail

```text
Now wire the operator workflow to the existing Supabase queue contracts.

Requirements for /operator/queue:
- Call mark_invite_ready_bookings before loading the queue.
- Load the queue from get_operator_queue.
- Use the returned fields from get_operator_queue:
  - booking_id
  - service_name
  - customer_name
  - phone
  - vehicle_label
  - slot_start
  - status
  - invite_ready
  - fasttrack_enabled
  - fasttrack_surcharge
- Do not assume starts_at or pending.
- Visually highlight FastTrack bookings.
- Show invite-ready bookings in a dedicated block.

Requirements for /operator/booking/:id:
- Load booking details using the existing tables and current schema:
  - bookings
  - services
  - vehicles
  - profiles
  - notification_logs
  - service_recommendations
- Use notification_logs as message history instead of booking_messages.
- Use the booking status lifecycle:
  - booked
  - confirmed
  - invite_ready
  - invited
  - arrived
  - in_service
  - completed
  - no_show
  - cancelled
- Invoke the existing Edge Function send-queue-invite with body { bookingId }.
- Preserve current UI and Ocean Carwash brand.
```

## Prompt 5: Admin Pages

```text
Now wire the admin pages to the existing Supabase schema without inventing unsupported columns.

Requirements:
- /admin/settings must bind to real locations fields:
  - name
  - address
  - timezone
  - queue_invite_window_minutes
  - fasttrack_surcharge
- Do not assume locations.phone unless it already exists in the connected schema.
- /admin/services must work with the current services schema including service_type and not depend on sort_order if unsupported.
- /admin/schedule must use business_hours.weekday and preserve slot_interval_minutes.
- /admin/templates must use notification_templates with:
  - template_key
  - name
  - channel
  - body
  - is_active
- Keep Ocean Carwash content and current visual language.
```

## Guardrails

Do not let Lovable:
- rename the brand to FastTrack
- create a second schema or second backend
- switch to native Lovable DB
- reintroduce `user_roles`, `booking_messages`, `starts_at`, `ends_at`, `pending`, or `user_id`
- replace the current UI with a generic new template
