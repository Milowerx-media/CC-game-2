// Steam / Desktop Electron Main Process (Windows, macOS, Linux / Steam Deck)
// Serves the shared HTML5 game over a zero-CORS loopback server & mirrors Steam Cloud JSON saves to userData/saves/.
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
const http = require("http");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".json": "application/json",
  ".svg": "image/svg+xml"
};

function getGameRoot() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "game")
    : path.resolve(__dirname, "..");
}

function getSaveDir() {
  const dir = path.join(app.getPath("userData"), "saves");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function safeSavePath(fileName) {
  const clean = path.basename(String(fileName || "campaign_slot_1.json")).replace(/[^a-zA-Z0-9._-]/g, "");
  return path.join(getSaveDir(), clean || "campaign_slot_1.json");
}

function startLocalGameServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      const full = path.resolve(rootDir, rel);
      if (!full.startsWith(rootDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, port: server.address().port });
    });
  });
}

let mainWindow = null;
let gameServer = null;

// Sync IPC handlers for window.steamBridge (used automatically by js/save.js!)
ipcMain.on("steam:readSave", (event, fileName) => {
  try {
    const p = safeSavePath(fileName);
    event.returnValue = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
  } catch {
    event.returnValue = null;
  }
});

ipcMain.on("steam:writeSave", (event, fileName, json) => {
  try {
    fs.writeFileSync(safeSavePath(fileName), String(json || ""), "utf8");
    event.returnValue = true;
  } catch {
    event.returnValue = false;
  }
});

ipcMain.on("steam:deleteSave", (event, fileName) => {
  try {
    const p = safeSavePath(fileName);
    if (fs.existsSync(p)) fs.unlinkSync(p);
    event.returnValue = true;
  } catch {
    event.returnValue = false;
  }
});

ipcMain.on("steam:quit", () => {
  app.quit();
});

app.whenReady().then(async () => {
  const rootDir = getGameRoot();
  const { server, port } = await startLocalGameServer(rootDir);
  gameServer = server;

  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: "#090c12",
    title: "Captain Cockatoo and the Feathered Freedom Fighters",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  mainWindow.loadURL(`http://127.0.0.1:${port}/index.html`);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
});

app.on("window-all-closed", () => {
  if (gameServer) {
    try { gameServer.close(); } catch {}
  }
  app.quit();
});
