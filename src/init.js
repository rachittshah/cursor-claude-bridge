'use strict';

const { installHooks, listAvailableHooks } = require('./hook-installer');
const { writeClaudeSettings, writeCursorHooks } = require('./config-writer');

async function runInit(projectRoot, options = {}) {
  const { quiet = false, overwrite = false, cursor = true, claude = true } = options;
  const installed = [];

  await installHooks(projectRoot, { overwrite });
  const hooks = listAvailableHooks();
  hooks.forEach(h => installed.push(`.claude/hooks/${h}`));

  if (claude) {
    await writeClaudeSettings(projectRoot);
    installed.push('.claude/settings.json');
  }

  if (cursor) {
    await writeCursorHooks(projectRoot);
    installed.push('.cursor/hooks.json');
  }

  if (!quiet) {
    console.log('\n✅ cursor-claude-bridge installed!\n');
    console.log('Files written:');
    installed.forEach(f => console.log(`  ${f}`));
    console.log('\nHooks active in both Claude Code and Cursor IDE.');
    console.log('Customize hook scripts in .claude/hooks/\n');
  }

  return { installed };
}

module.exports = { runInit };
