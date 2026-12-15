-- Migration 004: "Report an issue" from inside the app (Nick, 11 Dec 2026).
-- Nick runs this in the Supabase SQL editor after approving it. Safe to run more than once.
--
-- Time, user id (if signed in), optional location and optional contact email are saved with each one.
-- Walkers, signed in or not, can send a report: a problem with the app, or something on a
-- walk that is wrong or out of date. Phones can only add reports; nobody can read them
-- through the app. Nick and Veneeta read them in the Supabase dashboard (Table Editor, reports).

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('app', 'walk')),
  stop_id text check (stop_id is null or char_length(stop_id) <= 12),
  message text not null check (char_length(message) between 3 and 4000),
  contact text check (contact is null or char_length(contact) <= 200),
  lat double precision check (lat is null or lat between -90 and 90),
  lng double precision check (lng is null or lng between -180 and 180),
  app_version text check (app_version is null or char_length(app_version) <= 40),
  platform text check (platform is null or char_length(platform) <= 20),
  user_id uuid default auth.uid() references auth.users on delete set null,
  status text not null default 'new' check (status in ('new', 'seen', 'fixed', 'not a problem'))
);

alter table public.reports enable row level security;

drop policy if exists "anyone can send a report" on public.reports;
create policy "anyone can send a report" on public.reports for insert to anon, authenticated
  with check (status = 'new' and (user_id is null or user_id = (select auth.uid())));

revoke all on public.reports from anon, authenticated;
-- Columns for older runs of this migration
alter table public.reports add column if not exists lat double precision check (lat is null or lat between -90 and 90);
alter table public.reports add column if not exists lng double precision check (lng is null or lng between -180 and 180);

grant insert (kind, stop_id, message, contact, lat, lng, app_version, platform) on public.reports to anon, authenticated;
