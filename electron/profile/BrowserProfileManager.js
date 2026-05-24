const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathExists, safeReadJson, safeWriteJson } = require('../utils/fileHelpers');

class BrowserProfileManager {
  constructor(electronApp) {
    this.electronApp = electronApp;
  }

  get rootDir() {
    return path.join(this.electronApp.getPath('userData'), 'profiles');
  }

  async ensureRoot() {
    await fs.mkdir(this.rootDir, { recursive: true });
  }

  profilePath(id) {
    return path.join(this.rootDir, id, 'profile.json');
  }

  profileDir(id) {
    return path.join(this.rootDir, id);
  }

  async listProfiles() {
    await this.ensureRoot();
    const entries = await fs.readdir(this.rootDir, { withFileTypes: true });
    const profiles = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const profileFile = this.profilePath(entry.name);
      if (!(await pathExists(profileFile))) continue;
      const profile = await safeReadJson(profileFile);
      if (profile) profiles.push(profile);
    }

    return profiles.sort((a, b) => a.name.localeCompare(b.name));
  }

  async createProfile(input) {
    await this.ensureRoot();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const record = {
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

  async updateProfile(id, patch) {
    const current = await this.getProfile(id);
    const updated = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await safeWriteJson(this.profilePath(id), updated);
    return updated;
  }

  async deleteProfile(id) {
    await fs.rm(this.profileDir(id), { recursive: true, force: true });
  }

  async launchProfile(id) {
    const profile = await this.getProfile(id);
    const command = this.buildLaunchCommand(profile);
    return { ok: true, command };
  }

  async getProfile(id) {
    const profile = await safeReadJson(this.profilePath(id));
    if (!profile) {
      throw new Error(`Profile ${id} not found`);
    }
    return profile;
  }

  buildLaunchCommand(profile) {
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

module.exports = { BrowserProfileManager };
