import { contextBridge, ipcRenderer } from 'electron';
import type { BrowserProfileInput, BrowserProfileRecord } from './profile/BrowserProfileManager';

contextBridge.exposeInMainWorld('electronAPI', {
  overlayToggle: () => ipcRenderer.invoke('overlay:toggle'),
  listProfiles: () => ipcRenderer.invoke('profiles:list') as Promise<BrowserProfileRecord[]>,
  createProfile: (input: BrowserProfileInput) => ipcRenderer.invoke('profiles:create', input) as Promise<BrowserProfileRecord>,
  updateProfile: (id: string, patch: Partial<BrowserProfileInput>) => ipcRenderer.invoke('profiles:update', id, patch) as Promise<BrowserProfileRecord>,
  deleteProfile: (id: string) => ipcRenderer.invoke('profiles:delete', id) as Promise<void>,
  launchProfile: (id: string) => ipcRenderer.invoke('profiles:launch', id) as Promise<{ ok: boolean; command?: string }>,
  queryMemory: (query: string) => ipcRenderer.invoke('memory:query', query) as Promise<Array<{ id: string; text: string; score: number }>>,
  getAppLabel: () => ipcRenderer.invoke('app:get-label') as Promise<string>,
  setAppLabel: (label: string) => ipcRenderer.invoke('app:set-label', label) as Promise<string>,
});
