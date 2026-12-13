# Portfolio requirements

## Product

Create a responsive personal portfolio for Sarika Gavkar, a second-year B.Tech Information Technology student, using the supplied warm cream/burgundy editorial reference. The user asked for source code and explicitly selected Supabase (option 1) after the initialized project revealed a Manus-managed MySQL/auth mismatch.

## Public portfolio

- Hero, about, skills, projects, education, certifications, experience, achievements, gallery and contact sections, with accessible anchored navigation.
- Use the exact biography and personal details supplied by the user. The only initial project is Farm2Home with the supplied description and demo URL. Seed only the supplied skills, education and certifications; do not invent work history, achievements, testimonials, statistics, project URLs or photographs.
- No personal portrait was supplied. Show a designed initials/monogram placeholder until an actual photo is uploaded; do not use the screenshot's person as Sarika or generate a lookalike.
- Mobile-first responsive layout, reduced-motion support, keyboard focus styles, light/dark theme, smooth navigation, scroll progress, meaningful restrained animation, gallery lightbox and usable contact form.
- Public data should come from Supabase when configured. Without configuration, display clearly labeled local preview content; never expose a fake login or insecure admin editing mode.

## Admin and persistence

- `/admin` supports Supabase Auth email/password sign-in; only UIDs in `public.admin_users` can enter the content editor.
- Admin CRUD for profile, projects, skills, education, certifications, experience, achievements, gallery images and website settings; admin message list/read/delete.
- Public visitors may read only published portfolio data and insert validated contact messages. They cannot read messages, drafts, the admin allowlist or private profile-contact rows; the phone is exposed only through an explicit visibility-aware RPC.
- Supabase PostgreSQL RLS governs all access. Only public browser-safe Supabase URL/anon key are used; never place a service-role key in client code.
- Supabase Storage bucket `portfolio-assets` allows public reads of intended portfolio media and restricts uploads/updates/deletes to allowlisted admins.
- Keep `.env` out of source control; document Supabase project setup, SQL execution, admin enrollment, and local environment variables.

## Delivery constraints

- Provide the complete project source and setup documentation. No Supabase URL/key was supplied, so a real external Supabase connection and authenticated admin session cannot be verified in this environment. Do not claim that live Supabase CRUD works until those are configured.
- No publish/deploy request was made. Keep publishing separate from building and source delivery.
