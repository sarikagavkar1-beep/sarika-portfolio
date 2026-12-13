# Sarika Gavkar — Portfolio

A responsive editorial portfolio built with React, TypeScript, Vite, Framer Motion and Supabase. The visual direction comes from the supplied cream-and-burgundy portfolio reference. No personal portrait was included with the source material, so the site uses an illustrated SG monogram until Sarika uploads her own photo.

## Run the source

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Without Supabase environment variables, `/` shows factual sample content from the supplied brief, and `/admin` remains intentionally locked. This preview is not a working login and does not write to a browser-only mock database.

## Connect Supabase

Create a Supabase project. In **Settings → API**, copy the Project URL and the anon/publishable key into `.env`:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

The browser client uses only the public anon/publishable key. **Never place the `service_role` key in a `VITE_` variable, frontend source, or checked-in file.** Apply [`supabase/schema.sql`](supabase/schema.sql) once in the Supabase SQL Editor. It creates the portfolio tables, seed content, `portfolio-assets` bucket and row-level policies. Public media is deliberately readable by visitors; uploads, edits, and deletes require the authenticated admin allowlist. The phone number is stored in a separate `profile_contact` table, unreadable to visitors; the public site receives it only from a visibility-aware RPC when the admin explicitly enables display.

Then invite Sarika's email address in **Authentication → Users** (or create the user through the owner-controlled Supabase Auth flow). After that account exists, get its user UUID from the Users page and add exactly that UUID in SQL Editor:

```sql
insert into public.admin_users (user_id) values ('YOUR_AUTH_USER_UUID');
```

Sign into `/admin` using that invited Supabase account. The site checks `admin_users` and Supabase RLS separately; hiding the URL is not its security boundary. To revoke access, delete that UID from `public.admin_users`.

## Content management

The admin area includes a profile editor; CRUD screens for projects, skills, education, certifications, experience, achievements and gallery entries; profile-photo, image and resume-PDF uploads; website title/description/footer settings; and a private contact-message inbox. Unpublished records are hidden from anonymous visitors. Use the per-item display order to reorder records. The profile phone number is hidden by default and can be made visible in Profile settings.

The current contact flow stores messages with Supabase RLS and a client-side honeypot. It does not include CAPTCHA, server-side rate limiting, or email notifications; add an Edge Function/SMTP provider and abuse controls before using the form for high-volume public traffic. Browser-only checks are not a complete spam defense.

## Build and checks

```bash
pnpm check
pnpm build
```

## Source map

- `client/src/pages/Home.tsx`: public portfolio, theme, motion, gallery lightbox and contact form.
- `client/src/pages/Admin.tsx`: Supabase Auth, administrator allowlist check, content editors and private inbox.
- `client/src/lib/portfolio.ts`: public client setup, content types, initial factual sample content and data loading.
- `supabase/schema.sql`: Postgres tables, initial content, storage bucket and RLS policies.
- `.env.example`: public-safe connection placeholders only.

## Supplied content

The starting profile, exact biography, contact details, Farm2Home project, skills, education, and certificates come from the supplied prompt. No work experience, achievements, statistics, GitHub repo, certificate URLs, resume, or portrait has been invented. Add those only when real information and media are available.
