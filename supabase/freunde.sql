-- Einmalig in Supabase ausführen (SQL Editor > New query > einfügen > Run).
-- Legt öffentliche Profile (Name, Usertag, Bild) und Freundschaften an.
-- Freunde (beidseitig bestätigt) dürfen den Humidor-Bestand und die Fotos des anderen ansehen, aber nichts ändern.
-- Rauchnotizen bleiben privat.

-- Profile: für angemeldete Nutzer sichtbar, damit man sich per Usertag finden kann
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text,
  tag text unique check (tag ~ '^[a-z0-9_.]{2,24}$'),
  avatar text,
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.profiles to authenticated;
alter table public.profiles enable row level security;
drop policy if exists "Profile lesen" on public.profiles;
create policy "Profile lesen" on public.profiles for select to authenticated using (true);
drop policy if exists "eigenes Profil schreiben" on public.profiles;
create policy "eigenes Profil schreiben" on public.profiles for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "eigenes Profil ändern" on public.profiles;
create policy "eigenes Profil ändern" on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "eigenes Profil löschen" on public.profiles;
create policy "eigenes Profil löschen" on public.profiles for delete to authenticated using (user_id = auth.uid());

-- Freundschaften: Anfrage (pending) -> angenommen (accepted)
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester uuid not null default auth.uid() references auth.users(id) on delete cascade,
  addressee uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee)
);
create unique index if not exists friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));
grant select, insert, update, delete on public.friendships to authenticated;
alter table public.friendships enable row level security;
drop policy if exists "eigene Freundschaften lesen" on public.friendships;
create policy "eigene Freundschaften lesen" on public.friendships for select to authenticated
  using (auth.uid() in (requester, addressee));
drop policy if exists "Anfrage senden" on public.friendships;
create policy "Anfrage senden" on public.friendships for insert to authenticated
  with check (requester = auth.uid() and status = 'pending');
drop policy if exists "Anfrage annehmen" on public.friendships;
create policy "Anfrage annehmen" on public.friendships for update to authenticated
  using (addressee = auth.uid()) with check (addressee = auth.uid());
drop policy if exists "Freundschaft beenden" on public.friendships;
create policy "Freundschaft beenden" on public.friendships for delete to authenticated
  using (auth.uid() in (requester, addressee));

-- Hilfsfunktion: ist "other" ein bestätigter Freund des angemeldeten Nutzers?
create or replace function public.is_friend(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.friendships
    where status = 'accepted'
      and ((requester = auth.uid() and addressee = other) or (addressee = auth.uid() and requester = other))
  );
$$;
grant execute on function public.is_friend(uuid) to authenticated;

-- dasselbe für Ordnernamen im Foto-Speicher (Text statt uuid)
create or replace function public.is_friend_folder(folder text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.friendships
    where status = 'accepted'
      and ((requester = auth.uid() and addressee::text = folder) or (addressee = auth.uid() and requester::text = folder))
  );
$$;
grant execute on function public.is_friend_folder(text) to authenticated;

-- Freunde dürfen den Bestand lesen
drop policy if exists "Freunde sehen Zigarren" on public.cigars;
create policy "Freunde sehen Zigarren" on public.cigars for select to authenticated
  using (public.is_friend(user_id));

-- Freunde dürfen Fotos und Profilbilder lesen
drop policy if exists "Freunde sehen Fotos" on storage.objects;
create policy "Freunde sehen Fotos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.is_friend_folder((storage.foldername(name))[1]));
