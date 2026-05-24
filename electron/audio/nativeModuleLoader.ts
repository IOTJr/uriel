import { existsSync } from 'node:fs';
import path from 'node:path';

export function resolveNativeModulePath() {
  const devBase = path.join(process.cwd(), 'native-module', 'target', 'release');
  const packagedBase = path.join(process.resourcesPath, 'app.asar.unpacked', 'native-module', 'target', 'release');
  const bases = [process.env.URIEL_NATIVE_MODULE_DIR, packagedBase, devBase].filter(Boolean) as string[];
  const names = process.platform === 'win32'
    ? ['uriel_audio.node', 'index.win32-x64-msvc.node']
    : process.platform === 'darwin'
      ? ['uriel_audio.node', 'index.darwin-arm64.node', 'index.darwin-x64.node']
      : ['uriel_audio.node'];

  for (const base of bases) {
    for (const name of names) {
      const candidate = path.join(base, name);
      if (existsSync(candidate)) return candidate;
    }
  }

  return null;
}
