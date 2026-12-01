-- Einmalig in Supabase ausführen (SQL Editor > New query > einfügen > Run).
-- Legt einen privaten Foto-Speicher an. Jedes Konto darf nur Fotos in seinem eigenen Ordner sehen und ändern.

insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "eigene Fotos lesen" on storage.objects;
create policy "eigene Fotos lesen" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "eigene Fotos hochladen" on storage.objects;
create policy "eigene Fotos hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "eigene Fotos ändern" on storage.objects;
create policy "eigene Fotos ändern" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "eigene Fotos löschen" on storage.objects;
create policy "eigene Fotos löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
