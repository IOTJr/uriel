const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const manifest = path.join(root, 'native-module', 'Cargo.toml');
const releaseDir = path.join(root, 'native-module', 'target', 'release');
const addonBase = path.join(releaseDir, 'uriel_audio');
const addonTarget = path.join(releaseDir, 'uriel_audio.node');

execSync(`cargo build --manifest-path "${manifest}" --release`, {
  stdio: 'inherit',
  cwd: root,
});

const candidates = [
  `${addonBase}.dll`,
  `${addonBase}.dylib`,
  `${addonBase}.so`,
  addonTarget,
];

const source = candidates.find((candidate) => fs.existsSync(candidate));

if (!source) {
  throw new Error(`Unable to find a compiled native addon in ${releaseDir}`);
}

fs.copyFileSync(source, addonTarget);
console.log(`[build-native] copied ${path.basename(source)} -> uriel_audio.node`);