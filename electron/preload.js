const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  overlayToggle: () => ipcRenderer.invoke('overlay:toggle'),
  listProfiles: () => ipcRenderer.invoke('profiles:list'),
  createProfile: (input) => ipcRenderer.invoke('profiles:create', input),
  updateProfile: (id, patch) => ipcRenderer.invoke('profiles:update', id, patch),
  deleteProfile: (id) => ipcRenderer.invoke('profiles:delete', id),
  launchProfile: (id) => ipcRenderer.invoke('profiles:launch', id),
  queryMemory: (query) => ipcRenderer.invoke('memory:query', query),
  getAppLabel: () => ipcRenderer.invoke('app:get-label'),
  setAppLabel: (label) => ipcRenderer.invoke('app:set-label', label),
});
