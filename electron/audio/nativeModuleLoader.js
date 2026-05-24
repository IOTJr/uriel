const { existsSync } = require('node:fs');
const path = require('node:path');

function resolveNativeModulePath() {
  const devBase = path.join(process.cwd(), 'native-module', 'target', 'release');
  const packagedBase = path.join(process.resourcesPath, 'app.asar.unpacked', 'native-module', 'target', 'release');
  const bases = [process.env.URIEL_NATIVE_MODULE_DIR, packagedBase, devBase].filter(Boolean);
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

  // Fallback to a JS stub in development if available
  const devStub = path.join(process.cwd(), 'native-module', 'index.js');
  if (existsSync(devStub)) return devStub;

  return null;
}

module.exports = { resolveNativeModulePath };
