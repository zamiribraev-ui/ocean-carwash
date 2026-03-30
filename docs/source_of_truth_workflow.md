# Source Of Truth Workflow

## Canonical Systems

- Local repo: canonical source for app code, Supabase contract, deployment files, and docs.
- GitHub: canonical remote history for the same local repo.
- Lovable project `22b4f472-9e84-4664-8934-d9c2f7078358`: secondary UI source and editor only.
- Supabase project `qmavsvktzozfstizhgig`: cloud project to keep.

## Merge Rule

When local and Lovable differ:

- keep local decisions for schema, RLS, RPCs, Edge Functions, seeds, env vars, and deployment steps
- pull from Lovable only when it contains newer UI structure, copy, styling, or page wiring that local does not yet have
- never let Lovable reintroduce old contracts such as `user_roles`, `user_id`, `starts_at`, `booking_messages`, or `pending`

## Working Rule

Use this default workflow going forward:

1. Make the real change locally.
2. Commit it to GitHub.
3. If you intentionally use Lovable for a UI pass, export or sync that change back into GitHub the same day.
4. Do not keep long-lived Lovable-only changes.

## Snapshot Rule

Before comparing the live Lovable project to local:

1. Create a temporary branch or folder named `lovable-snapshot`.
2. Export or sync the current Lovable code into it.
3. Diff that snapshot against local `main`.
4. Merge only the UI changes you actually want.

## Cloud Rule

- Do not create a second Supabase project for the same product.
- Do not rerun the full bootstrap SQL on a live-ish project without a diff.
- If the cloud project differs from local, add a new forward-only patch migration instead of rewriting history.
