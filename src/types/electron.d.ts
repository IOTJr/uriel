export {};

declare global {
  interface Window {
    electronAPI: {
      overlayToggle: () => Promise<{ visible: boolean }>;
      listProfiles: () => Promise<Array<{ id: string; name: string; engine: string; proxyUrl?: string; vpnConfigPath?: string; launchUrl?: string; notes?: string; mediaFilePath?: string }>>;
      createProfile: (input: { name: string; engine: 'chromium' | 'firefox'; proxyUrl?: string; vpnConfigPath?: string; launchUrl?: string; notes?: string; mediaFilePath?: string }) => Promise<any>;
      updateProfile: (id: string, patch: Partial<{ name: string; engine: 'chromium' | 'firefox'; proxyUrl?: string; vpnConfigPath?: string; launchUrl?: string; notes?: string; mediaFilePath?: string }>) => Promise<any>;
      deleteProfile: (id: string) => Promise<void>;
      launchProfile: (id: string) => Promise<{ ok: boolean; command?: string }>;
      queryMemory: (query: string) => Promise<Array<{ id: string; text: string; score: number }>>;
      getAppLabel: () => Promise<string>;
      setAppLabel: (label: string) => Promise<string>;
    };
  }
}
