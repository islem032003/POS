const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let nextProcess;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Lancer le serveur Next.js
  nextProcess = spawn('npm', ['run', 'start'], {
    cwd: path.join(__dirname),
    shell: true,
    env: process.env,
  });

  // Attendre que le serveur démarre
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:3000');
  }, 3000); // attends 3s avant d'ouvrir la page
}

app.on('ready', createWindow);
app.on('window-all-closed', () => {
  if (nextProcess) nextProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});
