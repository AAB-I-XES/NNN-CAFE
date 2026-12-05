# NNN Restaurant

Next.js app scaffold with Supabase SSR clients and a row-level-security-enabled
schema for menu items and customer orders.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set the URL and anon key from your
   Supabase project's API settings.
3. Apply the migration in `supabase/migrations` using the Supabase SQL Editor,
   or initialize/link the Supabase CLI project and run `supabase db push`.
4. Start the app with `npm run dev`.

The anon key is intended for browser use and is protected by database RLS.
Never expose a service-role key through a `NEXT_PUBLIC_` variable. Menu reads
are public; order tables are read-only to authenticated owners. Order writes
remain disabled until a trusted server flow validates catalog prices and
authentication.

The current checkout is a static design and does not process payments or submit
orders. Add authentication, server-side price verification, and a payment
provider before enabling live checkout.

## Project layout

- `app/features/menu`: menu catalog and types
- `app/features/restaurant`: screen rendering and presentation
- `app/lib/supabase`: typed browser/server Supabase clients
- `proxy.ts`: refreshes Supabase auth cookies on auth/account routes
- `supabase/migrations`: database schema and RLS policies

## 3D model attribution

This work is based on "Food Bowl Low Quality"
(https://sketchfab.com/3d-models/food-bowl-low-quality-9fb729e22cfb4c489d0d2d50d76f9a89)
by ElenaDePasion licensed under CC-BY-4.0.
