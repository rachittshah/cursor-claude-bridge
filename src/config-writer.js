'use strict';

const fs = require('fs-extra');
const path = require('path');

const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');

/**
 * Check if a hook handler already exists in an array by command string.
 * Used to make mergeHooks idempotent.
 */
function hookExists(existing, incoming) {
  return existing.some(h =>
    h.type === incoming.type && h.command === incoming.command
  );
}

/**
 * Merge two hook configs. Idempotent: does not duplicate existing entries.
 * Running `ccb init` multiple times is safe.
 */
function mergeHooks(existing, incoming) {
  const result = { ...existing };
  if (!result.hooks) result.hooks = {};
  const incomingHooks = incoming.hooks || {};
  for (const [event, groups] of Object.entries(incomingHooks)) {
    if (!result.hooks[event]) {
      result.hooks[event] = [];
    }
    for (const group of groups) {
      // Deduplicate by hook command within each matcher group
      const newHooks = (group.hooks || []).filter(
        h => !result.hooks[event].some(
          existingGroup => (existingGroup.hooks || []).some(
            eh => hookExists([eh], h)
          )
        )
      );
      if (newHooks.length > 0) {
        result.hooks[event] = [
          ...result.hooks[event],
          { ...group, hooks: newHooks }
        ];
      }
    }
  }
  return result;
}

async function writeClaudeSettings(projectRoot) {
  const claudeDir = path.join(projectRoot, '.claude');
  const settingsPath = path.join(claudeDir, 'settings.json');
  const template = await fs.readJson(path.join(TEMPLATES_DIR, 'claude-settings-fragment.json'));

  await fs.ensureDir(claudeDir);

  let existing = {};
  if (await fs.pathExists(settingsPath)) {
    existing = await fs.readJson(settingsPath);
  }

  const merged = mergeHooks(existing, template);
  const result = { ...existing, hooks: merged.hooks };
  await fs.writeJson(settingsPath, result, { spaces: 2 });
}

async function writeCursorHooks(projectRoot) {
  const cursorDir = path.join(projectRoot, '.cursor');
  const hooksPath = path.join(cursorDir, 'hooks.json');
  const template = await fs.readJson(path.join(TEMPLATES_DIR, 'cursor-hooks-fragment.json'));

  await fs.ensureDir(cursorDir);

  let existing = {};
  if (await fs.pathExists(hooksPath)) {
    existing = await fs.readJson(hooksPath);
  }

  const merged = mergeHooks(existing, template);
  await fs.writeJson(hooksPath, merged, { spaces: 2 });
}

module.exports = { writeClaudeSettings, writeCursorHooks, mergeHooks };
