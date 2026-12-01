# Mein Humidor

Private Zigarren-App von Knut (Deutsch, kein Entwickler: einfach erklären, kurze Schritte).

## Aufbau
- `app/`: statische Web-App (HTML/CSS/JS, kein Build-Schritt). Wird als Handy-Website (PWA, iPhone „Zum Home-Bildschirm“) und in der PC-App verwendet.
- `desktop/main.js` + `package.json`: Electron-Hülle. `npm start` zum Testen, `npm run build` erzeugt `dist/Mein Humidor Setup x.y.z.exe` (NSIS).
  - Bekanntes Problem: electron-builder kann winCodeSign wegen fehlender Symlink-Rechte nicht entpacken. Lösung: das .7z aus `%LOCALAPPDATA%\electron-builder\Cache\winCodeSign` mit `node_modules\7zip-bin\win\x64\7za.exe` nach `...\winCodeSign\winCodeSign-2.6.0` entpacken (Fehler zu darwin-Symlinks ignorieren).
  - `REMOTE_URL` in main.js: sobald die Website gehostet ist, lädt die PC-App von dort (dann keine neue .exe nötig für Änderungen).
- Speicher: Supabase, Tabellen `cigars` und `smokes` mit Spalte `data` (jsonb) + `user_id`, RLS pro Nutzer (`supabase/einrichtung.sql`). Anmeldung per E-Mail + Passwort. Abgleich durch Neuladen bei Fokus/alle 60 s.
- `app/config.js`: Supabase-URL und anon-Key (öffentlich unbedenklich). Niemals den service_role-Key eintragen.
- Supabase-JS kommt per CDN (jsdelivr, Version fest gepinnt).

## Veröffentlichen
- Repo: https://github.com/khtmn-lab/humidor (öffentlich). Branch `main` = alles, Branch `gh-pages` = Inhalt von `app/` (per `npm run website` = git subtree push).
- Website: https://khtmn-lab.github.io/humidor/ (GitHub Pages aus gh-pages, root). Die PC-App lädt diese URL (REMOTE_URL), daher reicht `npm run website` für PC + Handy.
- GitHub Pages cacht 10 Min. Bei JEDER Veröffentlichung dieselbe Zahl N hochzählen in: `APP_V` (app/app.js), `app/version.json` und `?v=N` an style.css/config.js/app.js in `app/index.html`. Die App prüft version.json und lädt sich bei neuerer Version selbst neu (wichtig fürs iPhone). Die PC-App leert zusätzlich beim Start ihren Cache.
- Git-Anmeldung liegt im Windows-Credential-Manager (Knut hat sich einmal angemeldet).
- Commits mit `-c user.name="Knut" -c user.email="humidor@localhost"` (keine globale git-Identität gesetzt).

## Regeln
- Daten der Nutzer nie ändern oder löschen, außer Knut verlangt es ausdrücklich.
- Feldnamen in `data` nicht umbenennen, sonst passen bestehende Einträge nicht mehr.
- Altes Artifact: https://claude.ai/artifact/41CvRtqUVJwdrRRsGvKUsm (Quelltext in `alte-version/`), hatte keine Einträge.
