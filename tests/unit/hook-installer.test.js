const fs = require('fs-extra');
const path = require('path');
const os = require('os');
const { installHooks, listAvailableHooks } = require('../../src/hook-installer');

describe('listAvailableHooks', () => {
  test('returns an array of hook names ending in .sh', () => {
    const hooks = listAvailableHooks();
    expect(Array.isArray(hooks)).toBe(true);
    expect(hooks.length).toBeGreaterThan(0);
    expect(hooks).toContain('lint.sh');
    expect(hooks).toContain('block-dangerous.sh');
  });
});

describe('installHooks', () => {
  let tmpDir;
  beforeEach(async () => { tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ccb-install-')); });
  afterEach(async () => { await fs.remove(tmpDir); });

  test('copies all hook scripts to .claude/hooks/', async () => {
    await installHooks(tmpDir);
    const hooksDir = path.join(tmpDir, '.claude', 'hooks');
    expect(await fs.pathExists(hooksDir)).toBe(true);
    const files = await fs.readdir(hooksDir);
    expect(files).toContain('lint.sh');
    expect(files).toContain('block-dangerous.sh');
    expect(files).toContain('git-context.sh');
  });

  test('makes hook scripts executable', async () => {
    await installHooks(tmpDir);
    const lintScript = path.join(tmpDir, '.claude', 'hooks', 'lint.sh');
    const stat = await fs.stat(lintScript);
    expect(stat.mode & 0o100).toBe(0o100);
  });

  test('does not overwrite existing hooks when overwrite=false', async () => {
    const hooksDir = path.join(tmpDir, '.claude', 'hooks');
    await fs.ensureDir(hooksDir);
    await fs.writeFile(path.join(hooksDir, 'lint.sh'), '# custom lint');
    await installHooks(tmpDir, { overwrite: false });
    const content = await fs.readFile(path.join(hooksDir, 'lint.sh'), 'utf-8');
    expect(content).toBe('# custom lint');
  });

  test('overwrites existing hooks when overwrite=true', async () => {
    const hooksDir = path.join(tmpDir, '.claude', 'hooks');
    await fs.ensureDir(hooksDir);
    await fs.writeFile(path.join(hooksDir, 'lint.sh'), '# custom lint');
    await installHooks(tmpDir, { overwrite: true });
    const content = await fs.readFile(path.join(hooksDir, 'lint.sh'), 'utf-8');
    expect(content).not.toBe('# custom lint');
  });
});
