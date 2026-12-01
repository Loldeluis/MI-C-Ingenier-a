create extension if not exists pgcrypto;

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id text primary key default 'main',
  site_title text not null default 'MI&C Ingeniería | Proyectos que construyen confianza',
  site_description text not null default 'MI&C Ingeniería. Conoce nuestros servicios y proyectos.',
  brand jsonb not null default '{}'::jsonb,
  navigation jsonb not null default '[]'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  hero jsonb not null default '{}'::jsonb,
  about jsonb not null default '{}'::jsonb,
  services_section jsonb not null default '{}'::jsonb,
  projects_section jsonb not null default '{}'::jsonb,
  call_to_action jsonb not null default '{}'::jsonb,
  contact jsonb not null default '{}'::jsonb,
  footer jsonb not null default '{}'::jsonb,
  section_visibility jsonb not null default '{}'::jsonb,
  section_order jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  icon text,
  category text,
  phase text,
  cta_label text default 'Consultar',
  cta_href text default '#contacto',
  display_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  images jsonb not null default '[]'::jsonb,
  image_alt text,
  category text,
  category_key text,
  location text,
  project_date date,
  link_href text default '#contacto',
  is_sample boolean not null default true,
  display_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select on public.site_settings, public.services, public.projects to anon, authenticated;
grant all on public.site_settings, public.services, public.projects to authenticated;
grant select on public.admin_profiles to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where user_id = auth.uid()
      and role in ('admin', 'editor')
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.site_settings;
create trigger set_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.services;
create trigger set_updated_at before update on public.services
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.projects;
create trigger set_updated_at before update on public.projects
for each row execute function public.set_updated_at();

alter table public.admin_profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;

drop policy if exists "public can read published settings" on public.site_settings;
create policy "public can read published settings"
on public.site_settings for select
to anon, authenticated
using (true);

drop policy if exists "admins manage settings" on public.site_settings;
create policy "admins manage settings"
on public.site_settings for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "public can read published services" on public.services;
create policy "public can read published services"
on public.services for select
to anon, authenticated
using (published = true);

drop policy if exists "admins manage services" on public.services;
create policy "admins manage services"
on public.services for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "public can read published projects" on public.projects;
create policy "public can read published projects"
on public.projects for select
to anon, authenticated
using (published = true);

drop policy if exists "admins manage projects" on public.projects;
create policy "admins manage projects"
on public.projects for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "users read own profile" on public.admin_profiles;
create policy "users read own profile"
on public.admin_profiles for select
to authenticated
using (user_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('mic-site-images', 'mic-site-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public read site images" on storage.objects;
create policy "public read site images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'mic-site-images');

drop policy if exists "admins upload site images" on storage.objects;
create policy "admins upload site images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'mic-site-images' and public.is_admin());

drop policy if exists "admins update site images" on storage.objects;
create policy "admins update site images"
on storage.objects for update
to authenticated
using (bucket_id = 'mic-site-images' and public.is_admin())
with check (bucket_id = 'mic-site-images' and public.is_admin());

drop policy if exists "admins delete site images" on storage.objects;
create policy "admins delete site images"
on storage.objects for delete
to authenticated
using (bucket_id = 'mic-site-images' and public.is_admin());
