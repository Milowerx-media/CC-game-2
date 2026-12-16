// Safe Context-Isolated Bridge between the HTML5 Game (js/save.js) and Desktop/Steam Host
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("steamBridge", {
  platform: process.platform,
  readSave: (fileName) => ipcRenderer.sendSync("steam:readSave", fileName),
  writeSave: (fileName, json) => ipcRenderer.sendSync("steam:writeSave", fileName, json),
  deleteSave: (fileName) => ipcRenderer.sendSync("steam:deleteSave", fileName),
  quit: () => ipcRenderer.send("steam:quit")
});
