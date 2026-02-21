const { detectEnv } = require('../../src/detect');

describe('detectEnv', () => {
  const originalEnv = process.env;

  beforeEach(() => { process.env = { ...originalEnv }; });
  afterEach(() => { process.env = originalEnv; });

  test('returns "claude-code" when CLAUDE_SESSION_ID is set', () => {
    process.env.CLAUDE_SESSION_ID = 'abc123';
    delete process.env.CURSOR_TRACE_ID;
    expect(detectEnv()).toBe('claude-code');
  });

  test('returns "cursor" when CURSOR_TRACE_ID is set', () => {
    delete process.env.CLAUDE_SESSION_ID;
    process.env.CURSOR_TRACE_ID = 'xyz789';
    expect(detectEnv()).toBe('cursor');
  });

  test('returns "unknown" when neither is set', () => {
    delete process.env.CLAUDE_SESSION_ID;
    delete process.env.CURSOR_TRACE_ID;
    expect(detectEnv()).toBe('unknown');
  });

  test('claude-code takes precedence when both are set', () => {
    process.env.CLAUDE_SESSION_ID = 'abc';
    process.env.CURSOR_TRACE_ID = 'xyz';
    expect(detectEnv()).toBe('claude-code');
  });
});
