declare const __dirname: string;

declare const process: {
  platform: string;
  cwd(): string;
  env: Record<string, string | undefined>;
  resourcesPath: string;
  argv: string[];
};

declare function require(id: string): any;

declare class Buffer extends Uint8Array {
  static from(input: ArrayLike<number> | string | ArrayBuffer, encoding?: string): Buffer;
}

declare module 'electron' {
  export const app: any;
  export const BrowserWindow: any;
  export const globalShortcut: any;
  export const ipcMain: any;
  export const Menu: any;
  export const nativeTheme: any;
  export const contextBridge: any;
  export const ipcRenderer: any;
}

declare module 'node:path' {
  const path: any;
  export default path;
}

declare module 'node:fs/promises' {
  const fs: any;
  export default fs;
}

declare module 'node:fs' {
  export const existsSync: any;
}

declare module 'node:crypto' {
  export const randomUUID: any;
}

declare module 'better-sqlite3' {
  const Database: any;
  export default Database;
}
