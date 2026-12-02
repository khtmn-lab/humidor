-- Einmalig in Supabase ausführen (SQL Editor > New query > einfügen > Run).
-- Voraussetzung: freunde.sql wurde schon ausgeführt.
-- 1) Freunde dürfen deine Rauchnotizen lesen (für den Feed „Neu bei Freunden“), aber nicht ändern.
-- 2) Empfehlungen: du kannst bestätigten Freunden Zigarren empfehlen.

drop policy if exists "Freunde sehen Rauchnotizen" on public.smokes;
create policy "Freunde sehen Rauchnotizen" on public.smokes for select to authenticated
  using (public.is_friend(user_id));

create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null default auth.uid() references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.recommendations to authenticated;
alter table public.recommendations enable row level security;

drop policy if exists "Empfehlungen lesen" on public.recommendations;
create policy "Empfehlungen lesen" on public.recommendations for select to authenticated
  using (auth.uid() in (from_user, to_user));
drop policy if exists "Empfehlung senden" on public.recommendations;
create policy "Empfehlung senden" on public.recommendations for insert to authenticated
  with check (from_user = auth.uid() and public.is_friend(to_user));
drop policy if exists "Empfehlung entfernen" on public.recommendations;
create policy "Empfehlung entfernen" on public.recommendations for delete to authenticated
  using (auth.uid() in (from_user, to_user));
