# Route Audit Checklist

Use this checklist before any large Lovable prompt pass.

## Before You Audit

1. Snapshot the current Lovable code into a temporary `lovable-snapshot` branch or folder.
2. Compare that snapshot against local `main`.
3. If local and Lovable disagree on backend contracts, local wins.

## Route States

For each route, mark one of:

- `live_data` - already connected to real Supabase data
- `placeholder` - UI exists, but actions or data are mocked
- `broken` - route is missing, errors, or is unusable

## Routes To Audit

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

## What To Record Per Route

- route state
- visible branding correctness (`Ocean Carwash` vs any old naming)
- whether data is live or mocked
- whether form actions really write to Supabase
- whether auth/role guards are real
- whether errors and loading states are real or decorative

## Priority Order After Audit

1. `/book`
2. `/operator/queue`
3. `/operator/booking/:id`
4. `/profile`, `/vehicles`, `/my-bookings`
5. `/admin/settings`, `/admin/services`, `/admin/schedule`, `/admin/templates`
