'use strict';

const fs = require('fs-extra');
const path = require('path');

const HOOKS_SOURCE_DIR = path.join(__dirname, '..', 'hooks', 'shared');

function listAvailableHooks() {
  return fs.readdirSync(HOOKS_SOURCE_DIR).filter(f => f.endsWith('.sh'));
}

async function installHooks(projectRoot, options = {}) {
  const { overwrite = false } = options;
  const targetDir = path.join(projectRoot, '.claude', 'hooks');
  await fs.ensureDir(targetDir);

  const hooks = listAvailableHooks();
  for (const hook of hooks) {
    const src = path.join(HOOKS_SOURCE_DIR, hook);
    const dest = path.join(targetDir, hook);

    if (!overwrite && (await fs.pathExists(dest))) {
      continue;
    }

    await fs.copy(src, dest);
    const stat = await fs.stat(dest);
    await fs.chmod(dest, stat.mode | 0o111);
  }
}

module.exports = { installHooks, listAvailableHooks };
