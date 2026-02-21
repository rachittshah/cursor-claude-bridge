const fs = require('fs-extra');
const path = require('path');
const os = require('os');
const { writeClaudeSettings, writeCursorHooks, mergeHooks } = require('../../src/config-writer');

describe('writeClaudeSettings', () => {
  let tmpDir;
  beforeEach(async () => { tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ccb-test-')); });
  afterEach(async () => { await fs.remove(tmpDir); });

  test('creates .claude/settings.json when it does not exist', async () => {
    await writeClaudeSettings(tmpDir);
    const settingsPath = path.join(tmpDir, '.claude', 'settings.json');
    expect(await fs.pathExists(settingsPath)).toBe(true);
    const content = await fs.readJson(settingsPath);
    expect(content).toHaveProperty('hooks');
    expect(content.hooks).toHaveProperty('PostToolUse');
  });

  test('merges with existing settings without overwriting other keys', async () => {
    const claudeDir = path.join(tmpDir, '.claude');
    await fs.ensureDir(claudeDir);
    await fs.writeJson(path.join(claudeDir, 'settings.json'), {
      model: 'claude-opus-4-6',
      customSetting: 'preserved'
    });
    await writeClaudeSettings(tmpDir);
    const content = await fs.readJson(path.join(claudeDir, 'settings.json'));
    expect(content.model).toBe('claude-opus-4-6');
    expect(content.customSetting).toBe('preserved');
    expect(content).toHaveProperty('hooks');
  });
});

describe('writeCursorHooks', () => {
  let tmpDir;
  beforeEach(async () => { tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ccb-test-')); });
  afterEach(async () => { await fs.remove(tmpDir); });

  test('creates .cursor/hooks.json with Shell matcher', async () => {
    await writeCursorHooks(tmpDir);
    const hooksPath = path.join(tmpDir, '.cursor', 'hooks.json');
    expect(await fs.pathExists(hooksPath)).toBe(true);
    const content = await fs.readJson(hooksPath);
    expect(content).toHaveProperty('hooks');
    expect(content.hooks.preToolUse[0].matcher).toBe('Shell');
  });
});

describe('mergeHooks', () => {
  test('merges two hook configs without losing entries', () => {
    const existing = {
      hooks: {
        PostToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'existing.sh' }] }]
      }
    };
    const incoming = {
      hooks: {
        PostToolUse: [{ matcher: 'Write|Edit', hooks: [{ type: 'command', command: 'new.sh' }] }],
        Stop: [{ hooks: [{ type: 'command', command: 'stop.sh' }] }]
      }
    };
    const result = mergeHooks(existing, incoming);
    expect(result.hooks.PostToolUse).toHaveLength(2);
    expect(result.hooks.Stop).toHaveLength(1);
  });

  test('handles empty existing config', () => {
    const result = mergeHooks({}, { hooks: { Stop: [] } });
    expect(result.hooks.Stop).toEqual([]);
  });
});
