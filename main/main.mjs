import { app, BrowserWindow, dialog } from "electron";
import serve from "electron-serve";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (app.isPackaged) {
  serve({ directory: path.join(__dirname, "../out") });
}

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  if (app.isPackaged) {
    const indexHtml = path.join(__dirname, "../out/index.html");
    win
      .loadURL("app://-")
      .catch((err) => {
        if (fs.existsSync(indexHtml)) {
          win.loadFile(indexHtml).catch((e) => {
            dialog.showErrorBox(
              "Startup Error",
              `${e?.stack || e}`
            );
          });
        } else {
          dialog.showErrorBox(
            "Startup Error",
            `Packaged UI not found at:\n${indexHtml}\n\n${err?.stack || err}`
          );
        }
      });
    win.webContents.on("did-fail-load", () => {
      if (fs.existsSync(indexHtml)) {
        win.loadFile(indexHtml).catch(() => {});
      }
    });
  } else {
    win.loadURL("http://localhost:3000");
    win.webContents.on("did-fail-load", () => {
      win.webContents.reloadIgnoringCache();
    });
  }
};

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
