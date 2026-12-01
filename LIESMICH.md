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

## Etwas ändern

Am einfachsten: Öffne in der Claude-App unter „Code“ eine Sitzung in diesem Ordner und sag, was du möchtest.

Selbst ändern geht auch: Datei in VS Code öffnen, ändern, **Strg + S**.
Ausprobieren ohne neu zu installieren: in VS Code **Terminal > Neues Terminal**, dann `npm start`.

Neue .exe bauen: im Terminal `npm run build`, danach den neuen Installer aus `dist\` ausführen.
