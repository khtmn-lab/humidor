// PC-App (Electron): öffnet die Humidor-App in einem eigenen Fenster.
const { app, BrowserWindow, shell, session } = require("electron");
const path = require("path");

// Sobald die Handy-Website online ist, hier ihre Adresse eintragen.
// Dann lädt die PC-App immer die neueste Version von dort (Änderungen kommen ohne neue .exe an).
// Leer lassen = die mitgelieferten Dateien aus dem Ordner "app" verwenden.
const REMOTE_URL = "https://khtmn-lab.github.io/humidor/";

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 380,
    minHeight: 600,
    backgroundColor: "#13241d",
    autoHideMenuBar: true,
    title: "Mein Humidor",
    icon: path.join(__dirname, "..", "app", "icons", "icon-512.png"),
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  const loadLocal = () => win.loadFile(path.join(__dirname, "..", "app", "index.html"));
  if (REMOTE_URL) win.loadURL(REMOTE_URL).catch(loadLocal);
  else loadLocal();
  // Links nach außen im normalen Browser öffnen
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
}

// Beim Start den Zwischenspeicher leeren, damit immer die neueste Version der Website geladen wird
app.whenReady().then(() => session.defaultSession.clearCache()).then(createWindow);
app.on("window-all-closed", () => app.quit());
