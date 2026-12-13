# Architecture & design

## Design system

**Design movement:** contemporary editorial portfolio with the quiet confidence of an independent print journal, adapted from the supplied UGC portfolio reference rather than copying its personal imagery.

**Core principles:** (1) clear content hierarchy, (2) warm human color and generous whitespace, (3) functional credibility over decoration, (4) honest content and accessible motion.

**Color philosophy:** warm cream is the paper-like canvas; deep burgundy carries important headings and actions; soft pink adds a small human accent; pale blue is a restrained cool counterpoint. Dark mode deepens the burgundy/charcoal palette without changing the brand identity.

**Layout paradigm:** an asymmetrical editorial grid with a large narrative hero, offset project feature, narrow side labels, content rails and occasional vertical-stripe motifs; avoid dashboard-template uniformity on the public site.

**Signature elements:** outlined serif monogram portrait placeholder until a real photo is uploaded; burgundy/pink italic emphasis; thin editorial rules and cropped stripe patterns.

**Interaction philosophy:** restrained transitions that explain hierarchy, tactile hover states, direct anchor navigation, keyboard access and reduced-motion support. Motion never blocks reading.

**Animation:** word-level hero reveal, subtle image/shape entrance, scroll-triggered section reveals, project-card lift, smooth anchor scrolling, progress line and back-to-top control. Use Framer Motion `useReducedMotion` and CSS `prefers-reduced-motion` to remove nonessential movement.

**Typography:** elegant `DM Serif Display`/Georgia-style serif for display titles; `DM Sans`/system sans for UI and body text. Scale responsively with clamp, keep copy comfortable to read.

**Brand essence:** a thoughtful IT student's evolving path from curiosity to practical software, for peers, mentors and internship teams; personality: curious, deliberate, warm.

**Brand voice:** precise, human and forward-looking. Example: “Curious mind. Thoughtful code.” / “Learning by building, one useful idea at a time.”

**Wordmark & logo:** a compact “SG” monogram framed by a fine oval/line motif, set in an editorial serif; no external logo artwork is required.

**Signature brand color:** deep burgundy `#641F2D`.

## Technical structure

- React + TypeScript + Vite, Framer Motion and Lucide React in the existing `web-db-user` project.
- `client/src/lib/portfolio.ts` owns the public-safe Supabase client configuration, domain types, factual fallback content and read helpers.
- `client/src/pages/Home.tsx` renders public content and the contact form; `client/src/pages/Admin.tsx` provides Supabase-authenticated content management.
- Supabase is the intended provider. The client receives only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; the schema and RLS policies are in `supabase/schema.sql`. No service-role key is used or included.
- Database tables hold public profile fields, a separate RLS-protected `profile_contact` row, projects, skills, education, certifications, experience, achievements, gallery images, contact messages, settings and the admin UID allowlist. Content records have JSONB `data` for extensible details and publication/order/featured controls. The phone is returned to visitors only through a visibility-aware RPC.
- The `is_portfolio_admin()` security-definer function is the single RLS boundary for allowlisted authenticated admins. Public policies expose only published content, permit constrained contact inserts, and never expose message reads or drafts.
- Public media lives in the `portfolio-assets` Supabase Storage bucket; read is public by design for portfolio images, while all writes require admin membership.
- The initialized Manus server/database resources remain unused by application data access because the user explicitly chose Supabase. They are retained as project scaffolding and are not a substitute for a configured Supabase project.

## Setup boundary

Supabase credentials are not present in the conversation/project environment. The app must run its public fallback content safely without them; sign-in and persistence activate only when a real Supabase URL and anon key are provided and the checked-in schema has been applied. Admin access is manually allowlisted by the owner in Supabase after the invited user exists.
