import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathExists, safeReadJson, safeWriteJson } from '../utils/fileHelpers';

export type BrowserEngine = 'chromium' | 'firefox';

export interface BrowserProfileInput {
  name: string;
  engine: BrowserEngine;
  proxyUrl?: string;
  vpnConfigPath?: string;
  launchUrl?: string;
  notes?: string;
  mediaFilePath?: string;
}

export interface BrowserProfileRecord extends BrowserProfileInput {
  id: string;
  createdAt: string;
  updatedAt: string;
  profileDir: string;
  userDataDir: string;
}

export class BrowserProfileManager {
  constructor(private readonly electronApp: Electron.App) {}

  private get rootDir() {
    return path.join(this.electronApp.getPath('userData'), 'profiles');
  }

  private async ensureRoot() {
    await fs.mkdir(this.rootDir, { recursive: true });
  }

  private profilePath(id: string) {
    return path.join(this.rootDir, id, 'profile.json');
  }

  private profileDir(id: string) {
    return path.join(this.rootDir, id);
  }

  async listProfiles(): Promise<BrowserProfileRecord[]> {
    await this.ensureRoot();
    const entries = await fs.readdir(this.rootDir, { withFileTypes: true });
    const profiles: BrowserProfileRecord[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const profileFile = this.profilePath(entry.name);
      if (!(await pathExists(profileFile))) continue;
      const profile = await safeReadJson<BrowserProfileRecord>(profileFile);
      if (profile) profiles.push(profile);
    }

    return profiles.sort((a, b) => a.name.localeCompare(b.name));
  }

  async createProfile(input: BrowserProfileInput): Promise<BrowserProfileRecord> {
    await this.ensureRoot();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const record: BrowserProfileRecord = {
      ...input,
      id,
      createdAt: now,
      updatedAt: now,
      profileDir: this.profileDir(id),
      userDataDir: path.join(this.profileDir(id), 'user-data'),
    };

    await fs.mkdir(record.userDataDir, { recursive: true });
    await safeWriteJson(this.profilePath(id), record);
    return record;
  }

  async updateProfile(id: string, patch: Partial<BrowserProfileInput>): Promise<BrowserProfileRecord> {
    const current = await this.getProfile(id);
    const updated: BrowserProfileRecord = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await safeWriteJson(this.profilePath(id), updated);
    return updated;
  }

  async deleteProfile(id: string): Promise<void> {
    await fs.rm(this.profileDir(id), { recursive: true, force: true });
  }

  async launchProfile(id: string): Promise<{ ok: boolean; command: string }> {
    const profile = await this.getProfile(id);
    const command = this.buildLaunchCommand(profile);
    return { ok: true, command };
  }

  private async getProfile(id: string): Promise<BrowserProfileRecord> {
    const profile = await safeReadJson<BrowserProfileRecord>(this.profilePath(id));
    if (!profile) {
      throw new Error(`Profile ${id} not found`);
    }
    return profile;
  }

  private buildLaunchCommand(profile: BrowserProfileRecord): string {
    const args = [
      `--user-data-dir="${profile.userDataDir}"`,
      '--no-first-run',
      '--disable-background-networking',
      '--disable-default-apps',
      '--disable-sync',
    ];

    if (profile.engine === 'chromium') {
      args.push('--enable-features=UseOzonePlatform');
      if (profile.mediaFilePath) {
        args.push('--use-fake-device-for-media-stream');
        args.push(`--use-file-for-fake-video-capture="${profile.mediaFilePath}"`);
      }
    }

    if (profile.proxyUrl) {
      args.push(`--proxy-server="${profile.proxyUrl}"`);
    }

    return `${profile.engine === 'firefox' ? 'firefox' : 'chromium'} ${args.join(' ')}`;
  }
}
