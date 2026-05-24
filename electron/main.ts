import { app, BrowserWindow, globalShortcut, ipcMain, Menu, nativeTheme } from 'electron';
import path from 'node:path';
import { BrowserProfileManager } from './profile/BrowserProfileManager';
import { VectorStore } from './database/vectorStore';

const isDev = !app.isPackaged;

let mainWindow: BrowserWindow | null = null;
let overlayWindow: BrowserWindow | null = null;

const profileManager = new BrowserProfileManager(app);
const vectorStore = new VectorStore(app);

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    title: 'URIEL ai',
    backgroundColor: '#050816',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(app.getAppPath(), 'dist', 'index.html'));
  }

  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createOverlayWindow() {
  overlayWindow = new BrowserWindow({
    width: 420,
    height: 560,
    x: 24,
    y: 24,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  overlayWindow.setMenuBarVisibility(false);
  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  if (isDev) {
    overlayWindow.loadURL('http://localhost:5173/#overlay');
  } else {
    overlayWindow.loadFile(path.join(app.getAppPath(), 'dist', 'index.html'), { hash: 'overlay' });
  }
  overlayWindow.hide();
  overlayWindow.on('closed', () => {
    overlayWindow = null;
  });
}

function registerShortcuts() {
  globalShortcut.register('CommandOrControl+K', () => {
    if (!overlayWindow) return;
    overlayWindow.isVisible() ? overlayWindow.hide() : overlayWindow.showInactive();
  });
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  nativeTheme.themeSource = 'dark';

  createMainWindow();
  createOverlayWindow();
  registerShortcuts();

  ipcMain.handle('overlay:toggle', () => {
    if (!overlayWindow) return { visible: false };
    const visible = overlayWindow.isVisible();
    visible ? overlayWindow.hide() : overlayWindow.showInactive();
    return { visible: !visible };
  });

  ipcMain.handle('profiles:list', async () => profileManager.listProfiles());
  ipcMain.handle('profiles:create', async (_event, input) => profileManager.createProfile(input));
  ipcMain.handle('profiles:update', async (_event, id, patch) => profileManager.updateProfile(id, patch));
  ipcMain.handle('profiles:delete', async (_event, id) => profileManager.deleteProfile(id));
  ipcMain.handle('profiles:launch', async (_event, id) => profileManager.launchProfile(id));
  ipcMain.handle('memory:query', async (_event, query) => vectorStore.search(query));

  ipcMain.handle('app:get-label', () => app.getName());
  ipcMain.handle('app:set-label', async (_event, label: string) => {
    app.setName(label || 'URIEL ai');
    return app.getName();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
