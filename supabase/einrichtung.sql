-- Einmalig in Supabase ausführen: SQL Editor > New query > alles einfügen > Run.
-- Legt die zwei Tabellen an und sorgt dafür, dass jedes Konto nur seine eigenen Daten sieht.

create table if not exists public.cigars (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.smokes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Angemeldete Nutzer dürfen die Tabellen benutzen (welche Zeilen, regeln die Policies unten)
grant select, insert, update, delete on public.cigars to authenticated;
grant select, insert, update, delete on public.smokes to authenticated;

alter table public.cigars enable row level security;
alter table public.smokes enable row level security;

drop policy if exists "eigene Zigarren" on public.cigars;
create policy "eigene Zigarren" on public.cigars
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "eigene Rauchnotizen" on public.smokes;
create policy "eigene Rauchnotizen" on public.smokes
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
