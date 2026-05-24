const fs = require('node:fs/promises');
const path = require('node:path');

const sourceRoot = path.join(__dirname, '..', 'electron');
const outputRoot = path.join(__dirname, '..', 'dist-electron', 'electron');

async function copyDirectory(sourceDir, targetDir) {
  await fs.mkdir(targetDir, { recursive: true });
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });

  await Promise.all(entries.map(async (entry) => {
    const sourcePath = path.join(sourceDir, entry.name);
    const targetPath = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      await copyDirectory(sourcePath, targetPath);
      return;
    }

    if (entry.isFile() && entry.name.endsWith('.js')) {
      await fs.copyFile(sourcePath, targetPath);
    }
  }));
}

async function main() {
  await fs.rm(path.join(__dirname, '..', 'dist-electron'), { recursive: true, force: true });
  await copyDirectory(sourceRoot, outputRoot);
}

main().catch((error) => {
  console.error('[build-electron] Build failed:', error);
  process.exit(1);
});