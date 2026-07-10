const { app, BrowserWindow } = require('electron');
const path = require('path');
const { start } = require('./server');

let mainWindow;
let backendRuntime;

async function createWindow() {
  backendRuntime = await start();

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    title: 'Lacuna.js',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  });

  const targetUrl = `http://${backendRuntime.host}:${backendRuntime.port}`;
  mainWindow.loadURL(targetUrl);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  if (backendRuntime && backendRuntime.server) {
    backendRuntime.server.close(() => {
      console.log('Servidor Lacuna.js encerrado.');
    });
  }
});
