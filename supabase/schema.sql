-- Panel & Ink Starter PostgreSQL / Supabase Schema
-- Paste this into the Supabase SQL Editor when you are ready to enable Cloud Sync & Paid Plans.
-- Enforces strict per-user Row-Level Security (RLS) so users can ONLY access their own data.

create extension if not exists "pgcrypto";

-- 1. User Profiles & Plan Status
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text default '',
  plan_tier text not null default 'free' check (plan_tier in ('free', 'creator-plus', 'studio-pro', 'publisher-guild')),
  billing_status text not null default 'none' check (billing_status in ('none', 'active', 'past_due', 'canceled')),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Comic Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  genre text default '',
  creator_handle text default '',
  description text default '',
  characters_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Episodes
create table if not exists public.episodes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  episode_number text not null default 'EP. 01',
  title text not null,
  status text not null default 'Draft' check (status in ('Draft', 'Lettering', 'Ready', 'Published')),
  reading_direction text not null default 'ltr' check (reading_direction in ('ltr', 'rtl')),
  synopsis text default '',
  credits text default '',
  content_notes text default '',
  panels_json jsonb not null default '[]'::jsonb,
  release_plan_json jsonb not null default '{}'::jsonb,
  checklist_json jsonb not null default '[]'::jsonb,
  approvals_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. Episode Version Snapshots
create table if not exists public.episode_snapshots (
  id uuid primary key default gen_random_uuid(),
  episode_id uuid not null references public.episodes(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  panels_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security (RLS) on every table
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.episodes enable row level security;
alter table public.episode_snapshots enable row level security;

-- Strict Owner-Only Policies (prevents IDOR / cross-user access)
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users manage own projects" on public.projects for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Users manage own episodes" on public.episodes for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Users manage own snapshots" on public.episode_snapshots for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
