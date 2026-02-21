#!/usr/bin/env node
'use strict';

const { Command } = require('commander');
const { runInit } = require('../src/init');
const pkg = require('../package.json');

const program = new Command();

program
  .name('ccb')
  .description('cursor-claude-bridge — shared hooks for Claude Code and Cursor IDE')
  .version(pkg.version);

program
  .command('init')
  .description('Install cursor-claude-bridge hooks into the current project')
  .option('--overwrite', 'Overwrite existing hook scripts', false)
  .option('--no-cursor', 'Skip writing .cursor/hooks.json')
  .option('--no-claude', 'Skip writing .claude/settings.json')
  .option('-q, --quiet', 'Suppress output', false)
  .action(async (options) => {
    try {
      await runInit(process.cwd(), {
        overwrite: options.overwrite,
        cursor: options.cursor,
        claude: options.claude,
        quiet: options.quiet
      });
    } catch (err) {
      console.error('❌ Error:', err.message);
      process.exit(1);
    }
  });

program
  .command('list')
  .description('List available hook scripts')
  .action(() => {
    const { listAvailableHooks } = require('../src/hook-installer');
    console.log('\nAvailable hooks:');
    listAvailableHooks().forEach(h => console.log(`  ${h}`));
    console.log('');
  });

program.parse();
