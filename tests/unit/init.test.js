const fs = require('fs-extra');
const path = require('path');
const os = require('os');
const { runInit } = require('../../src/init');

describe('runInit', () => {
  let tmpDir;
  beforeEach(async () => { tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ccb-init-')); });
  afterEach(async () => { await fs.remove(tmpDir); });

  test('creates .claude/hooks/ with hook scripts', async () => {
    await runInit(tmpDir, { quiet: true });
    const hooksDir = path.join(tmpDir, '.claude', 'hooks');
    expect(await fs.pathExists(hooksDir)).toBe(true);
    const files = await fs.readdir(hooksDir);
    expect(files.length).toBeGreaterThan(0);
  });

  test('creates .claude/settings.json', async () => {
    await runInit(tmpDir, { quiet: true });
    const settingsPath = path.join(tmpDir, '.claude', 'settings.json');
    expect(await fs.pathExists(settingsPath)).toBe(true);
    const content = await fs.readJson(settingsPath);
    expect(content).toHaveProperty('hooks');
  });

  test('creates .cursor/hooks.json', async () => {
    await runInit(tmpDir, { quiet: true });
    const cursorHooksPath = path.join(tmpDir, '.cursor', 'hooks.json');
    expect(await fs.pathExists(cursorHooksPath)).toBe(true);
  });

  test('returns list of installed files', async () => {
    const result = await runInit(tmpDir, { quiet: true });
    expect(result).toHaveProperty('installed');
    expect(Array.isArray(result.installed)).toBe(true);
    expect(result.installed.length).toBeGreaterThan(0);
  });

  test('skips .cursor/hooks.json when cursor=false', async () => {
    await runInit(tmpDir, { quiet: true, cursor: false });
    expect(await fs.pathExists(path.join(tmpDir, '.cursor', 'hooks.json'))).toBe(false);
  });

  test('skips .claude/settings.json when claude=false', async () => {
    await runInit(tmpDir, { quiet: true, claude: false });
    expect(await fs.pathExists(path.join(tmpDir, '.claude', 'settings.json'))).toBe(false);
  });
});
