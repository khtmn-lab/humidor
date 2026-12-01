# Mein Humidor

Deine Zigarren-App: als Programm auf dem PC und als Website fürs iPhone.
Beide zeigen dieselben Daten, weil alles im Online-Speicher (Supabase) liegt.

## Was ist was?

| Ordner / Datei | Wofür |
|---|---|
| `app/` | **Die App selbst.** Hier änderst du Aussehen und Funktionen. |
| `app/style.css` | Farben, Schriften, Abstände. Farben stehen ganz oben unter `:root`. |
| `app/app.js` | Was die App tut (Speichern, Statistik, Formulare). |
| `app/index.html` | Aufbau der Seiten und Eingabefenster. |
| `app/config.js` | Verbindung zum Online-Speicher. |
| `desktop/main.js` | Das Fenster der PC-App. |
| `supabase/einrichtung.sql` | Einmalige Einrichtung des Online-Speichers. |
| `dist/` | Hier landet nach dem Bauen der Installer `Mein Humidor Setup ….exe`. |
| `alte-version/` | Die frühere Claude-Artifact-Version, nur zum Nachschauen. |

## PC-App installieren

Doppelklick auf `dist\Mein Humidor Setup 1.0.0.exe`. Windows zeigt eventuell
„Der Computer wurde durch Windows geschützt“, weil die App nicht von einer Firma signiert ist:
**Weitere Informationen**, dann **Trotzdem ausführen**. Danach liegt „Mein Humidor“ auf dem Desktop und im Startmenü.

## Handy (iPhone)

Adresse: **https://khtmn-lab.github.io/humidor/**
In **Safari** öffnen, unten auf das Teilen-Symbol (Quadrat mit Pfeil), **Zum Home-Bildschirm**, **Hinzufügen**.
Danach startet die App vom Home-Bildschirm im Vollbild. Einmal anmelden, fertig.

## Etwas ändern

Am einfachsten: Öffne in der Claude-App unter „Code“ eine Sitzung in diesem Ordner und sag, was du möchtest.

Selbst ändern geht auch: Datei in `app/` in VS Code öffnen, ändern, **Strg + S**.
Ausprobieren: in VS Code **Terminal > Neues Terminal**, dann `npm start`.

## Änderungen veröffentlichen (Handy und PC)

Im Terminal:
```
git add -A
git commit -m "Was ich geändert habe"
git push
npm run website
```
Nach ca. 1 Minute haben Handy **und** PC-App die neue Version (die PC-App lädt die Website, eine neue .exe ist dafür nicht nötig).
Ohne Internet startet die PC-App mit der Version, die beim letzten Bauen der .exe eingebaut wurde.

Neue .exe nur nötig, wenn sich etwas in `desktop/` ändert: `npm run build`, dann Installer aus `dist\` ausführen.
