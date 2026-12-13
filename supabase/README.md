# Supabase setup

Run `schema.sql` in the Supabase SQL Editor. Then create/invite the owner's Auth user and allowlist its exact user UUID in `public.admin_users`. See the project [`README.md`](../README.md) for environment variables and sign-in steps.

Only the Supabase URL and public anon/publishable key belong in the browser environment. Never add a service-role key to this project. The schema enables RLS on every public table and uses the `is_portfolio_admin()` allowlist function for admin writes and private message reads.
