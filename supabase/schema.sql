-- Initial schema. Run only after creating a Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text default 'جدة',
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  unit_code text not null,
  unit_type text,
  area numeric(12,2),
  rooms integer,
  price numeric(14,2),
  status text not null default 'متاح' check (status in ('متاح','محجوز','مباع')),
  created_at timestamptz not null default now(),
  unique(project_id, unit_code)
);

-- Public view contains listing data only; never expose customer, contract or payment data here.
create or replace view public.public_units as
select u.id, u.unit_code, p.name as project_name, u.unit_type, u.area, u.rooms, u.price, u.status
from public.units u join public.projects p on p.id = u.project_id
where p.is_published = true and u.status = 'متاح';

alter table public.projects enable row level security;
alter table public.units enable row level security;
