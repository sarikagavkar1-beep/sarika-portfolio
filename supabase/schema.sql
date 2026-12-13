-- Sarika Gavkar portfolio schema for Supabase (PostgreSQL).
-- Run this file in Supabase SQL Editor, then invite Sarika's account and run the
-- one-line admin enrollment shown in README.md with her actual Auth user UUID.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to authenticated;
grant execute on function public.is_portfolio_admin() to anon;

create table if not exists public.profiles (
  id uuid primary key default '00000000-0000-0000-0000-000000000001',
  full_name text not null default 'Sarika Gavkar',
  hero_heading text not null default 'Curious mind.\nThoughtful code.',
  subtitle text not null default 'Aspiring Software Engineer · IT Student',
  bio text not null default '',
  location text not null default 'Mumbai, Maharashtra, India',
  email text not null default 'sarikagavkar1@gmail.com',
  github_url text not null default 'https://github.com/sarikagavkar1-beep',
  linkedin_url text not null default 'https://www.linkedin.com/in/sarika-gavkar-a15427440/',
  resume_url text not null default '',
  avatar_url text not null default '',
  availability text not null default 'Open to learning opportunities',
  current_learning text not null default 'Java · Problem solving',
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Keep the phone number out of public profile rows. The browser receives it only
-- through a public-safe RPC when visibility is explicitly enabled.
create table if not exists public.profile_contact (
  id uuid primary key default '00000000-0000-0000-0000-000000000001',
  phone text not null default '9529307416',
  phone_visible boolean not null default false,
  updated_at timestamptz not null default now()
);

create or replace function public.get_public_profile_phone()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case when phone_visible then phone else null end
  from public.profile_contact
  where id = '00000000-0000-0000-0000-000000000001';
$$;
revoke all on function public.get_public_profile_phone() from public;
grant execute on function public.get_public_profile_phone() to anon, authenticated;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  data jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  data jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  data jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  data jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  data jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  data jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  data jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.website_settings (
  id uuid primary key default '00000000-0000-0000-0000-000000000002',
  site_title text not null default 'Sarika Gavkar — Portfolio',
  site_description text not null default 'Sarika Gavkar is an Information Technology student and aspiring software engineer in Mumbai, India.',
  footer_text text not null default 'Made with curiosity in Mumbai.',
  sections jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) between 5 and 254),
  subject text not null check (char_length(subject) between 2 and 160),
  message text not null check (char_length(message) between 10 and 5000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare tbl text;
begin
  foreach tbl in array array['profiles','profile_contact','projects','skills','education','certifications','experience','achievements','gallery_images','website_settings'] loop
    execute format('drop trigger if exists touch_updated_at on public.%I', tbl);
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()', tbl);
  end loop;
end $$;

-- Enable RLS everywhere; anonymous clients cannot read drafts, private messages,
-- or admin membership. Admin mutations require an authenticated allowlisted UID.
do $$
declare tbl text;
begin
  foreach tbl in array array['profiles','profile_contact','projects','skills','education','certifications','experience','achievements','gallery_images','website_settings','contact_messages','admin_users'] loop
    execute format('alter table public.%I enable row level security', tbl);
  end loop;
end $$;

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.projects, public.skills, public.education, public.certifications, public.experience, public.achievements, public.gallery_images, public.website_settings to anon, authenticated;
grant insert, update, delete on public.profiles, public.projects, public.skills, public.education, public.certifications, public.experience, public.achievements, public.gallery_images, public.website_settings to authenticated;
grant select, insert, update, delete on public.profile_contact to authenticated;
grant select on public.admin_users to authenticated;
grant insert, update, delete on public.admin_users to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

drop policy if exists "Public reads published profile" on public.profiles;
create policy "Public reads published profile" on public.profiles for select to anon, authenticated using (is_published or public.is_portfolio_admin());
drop policy if exists "Admins manage profile" on public.profiles;
create policy "Admins manage profile" on public.profiles for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
drop policy if exists "Admins manage private contact details" on public.profile_contact;
create policy "Admins manage private contact details" on public.profile_contact for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

do $$
declare tbl text;
begin
  foreach tbl in array array['projects','skills','education','certifications','experience','achievements','gallery_images'] loop
    execute format('drop policy if exists "Public reads published rows" on public.%I', tbl);
    execute format('create policy "Public reads published rows" on public.%I for select to anon, authenticated using (is_published or public.is_portfolio_admin())', tbl);
    execute format('drop policy if exists "Admins manage rows" on public.%I', tbl);
    execute format('create policy "Admins manage rows" on public.%I for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin())', tbl);
  end loop;
end $$;

drop policy if exists "Public reads site settings" on public.website_settings;
create policy "Public reads site settings" on public.website_settings for select to anon, authenticated using (true);
drop policy if exists "Admins manage site settings" on public.website_settings;
create policy "Admins manage site settings" on public.website_settings for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admins read contact messages" on public.contact_messages;
create policy "Admins read contact messages" on public.contact_messages for select to authenticated using (public.is_portfolio_admin());
drop policy if exists "Public sends contact message" on public.contact_messages;
create policy "Public sends contact message" on public.contact_messages for insert to anon, authenticated with check (
  char_length(trim(name)) between 2 and 100 and
  char_length(trim(email)) between 5 and 254 and
  position('@' in email) > 1 and
  char_length(trim(subject)) between 2 and 160 and
  char_length(trim(message)) between 10 and 5000
);
drop policy if exists "Admins manage contact messages" on public.contact_messages;
create policy "Admins manage contact messages" on public.contact_messages for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
drop policy if exists "Admins delete contact messages" on public.contact_messages;
create policy "Admins delete contact messages" on public.contact_messages for delete to authenticated using (public.is_portfolio_admin());

drop policy if exists "Admins can view own admin membership" on public.admin_users;
create policy "Admins can view own admin membership" on public.admin_users for select to authenticated using (user_id = auth.uid() or public.is_portfolio_admin());
drop policy if exists "Admins manage allowlist" on public.admin_users;
create policy "Admins manage allowlist" on public.admin_users for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Public portfolio media is intentionally public to visitors. Upload, update and
-- delete remain restricted to authenticated allowlisted admins.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-assets', 'portfolio-assets', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif','application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','application/pdf'];

drop policy if exists "Public reads portfolio assets" on storage.objects;
create policy "Public reads portfolio assets" on storage.objects for select to anon, authenticated using (bucket_id = 'portfolio-assets');
drop policy if exists "Admins upload portfolio assets" on storage.objects;
create policy "Admins upload portfolio assets" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());
drop policy if exists "Admins update portfolio assets" on storage.objects;
create policy "Admins update portfolio assets" on storage.objects for update to authenticated using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin()) with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());
drop policy if exists "Admins delete portfolio assets" on storage.objects;
create policy "Admins delete portfolio assets" on storage.objects for delete to authenticated using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

-- Seed only details explicitly supplied in Sarika's brief. No invented repositories,
-- testimonials, experiences, achievements, photographs, or performance metrics.
insert into public.profiles (id, full_name, hero_heading, subtitle, bio, location, email, github_url, linkedin_url, availability, current_learning, is_published)
values (
  '00000000-0000-0000-0000-000000000001',
  'Sarika Gavkar',
  'Curious mind.\nThoughtful code.',
  'Aspiring Software Engineer · IT Student',
  'I am a second-year Information Technology engineering student with a strong interest in software development and web technologies. I have a foundation in full stack development, working knowledge of SQL, and am currently learning Java to strengthen my programming and problem-solving skills. I enjoy building user-friendly web interfaces, exploring new technologies, and applying my knowledge to practical projects. I am continuously working to improve my technical skills and expand my understanding of software development. I am eager to learn, collaborate with others, and gain hands-on experience through projects and internship opportunities as I work toward becoming a skilled software engineer.',
  'Mumbai, Maharashtra, India',
  'sarikagavkar1@gmail.com',
  'https://github.com/sarikagavkar1-beep',
  'https://www.linkedin.com/in/sarika-gavkar-a15427440/',
  'Open to learning opportunities',
  'Java · Problem solving',
  true
) on conflict (id) do nothing;

insert into public.profile_contact (id, phone, phone_visible)
values ('00000000-0000-0000-0000-000000000001', '9529307416', false)
on conflict (id) do nothing;

insert into public.projects (title, data, sort_order, is_published, is_featured)
select 'Farm2Home', '{"description":"A platform designed to connect farmers directly with customers, allowing farmers to showcase and sell their agricultural products through an online platform.","category":"Web platform","technologies":[],"live_url":"https://farm2home-2-0-3g9q.vercel.app/","github_url":"","status":"Live","thumbnail_url":""}'::jsonb, 1, true, true
where not exists (select 1 from public.projects where title = 'Farm2Home');

insert into public.skills (title, data, sort_order, is_published)
select seed.title, seed.data::jsonb, seed.sort_order, true
from (values
  ('HTML', '{"category":"Frontend Development","currently_learning":false}', 1),
  ('CSS', '{"category":"Frontend Development","currently_learning":false}', 2),
  ('JavaScript', '{"category":"Frontend Development","currently_learning":false}', 3),
  ('Responsive Web Design', '{"category":"Frontend Development","currently_learning":false}', 4),
  ('SQL', '{"category":"Database","currently_learning":false}', 10),
  ('Database Design', '{"category":"Database","currently_learning":false}', 11),
  ('C', '{"category":"Programming Languages","currently_learning":false}', 20),
  ('C++', '{"category":"Programming Languages","currently_learning":false}', 21),
  ('Java', '{"category":"Programming Languages","currently_learning":true}', 22),
  ('VS Code', '{"category":"Tools & Technologies","currently_learning":false}', 30),
  ('Git', '{"category":"Tools & Technologies","currently_learning":false}', 31),
  ('GitHub', '{"category":"Tools & Technologies","currently_learning":false}', 32),
  ('Figma', '{"category":"Design","currently_learning":false}', 40),
  ('UI/UX Design', '{"category":"Design","currently_learning":false}', 41)
) as seed(title, data, sort_order)
where not exists (select 1 from public.skills);

insert into public.education (title, data, sort_order, is_published)
select 'Bachelor of Technology', '{"branch":"Information Technology","college":"Shree L.R. Tiwari College of Engineering, Mira Road","duration":"June 2025 – June 2029","current_status":"Second Year"}'::jsonb, 1, true
where not exists (select 1 from public.education);

insert into public.certifications (title, data, sort_order, is_published)
select seed.title, seed.data::jsonb, seed.sort_order, true
from (values
  ('Modern Full Stack Developer', '{"issuer":"Edquest, Surfboard","issued_at":"October 2026"}', 1),
  ('Gen AI Powered Data Analytics Job Simulation', '{"issuer":"Forage, Tata","issued_at":"October 2026"}', 2),
  ('Programming Fundamentals Using Python', '{"issuer":"Infosys Springboard","issued_at":"August 2026"}', 3)
) as seed(title, data, sort_order)
where not exists (select 1 from public.certifications);

insert into public.website_settings (id, site_title, site_description, footer_text)
values (
  '00000000-0000-0000-0000-000000000002',
  'Sarika Gavkar — Portfolio',
  'Sarika Gavkar is an Information Technology student and aspiring software engineer in Mumbai, India.',
  'Made with curiosity in Mumbai.'
) on conflict (id) do nothing;
