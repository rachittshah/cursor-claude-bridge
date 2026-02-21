'use strict';

/**
 * Detect which AI IDE tool is running this hook.
 * Claude Code sets CLAUDE_SESSION_ID; Cursor sets CURSOR_TRACE_ID.
 * @returns {'claude-code' | 'cursor' | 'unknown'}
 */
function detectEnv() {
  if (process.env.CLAUDE_SESSION_ID) return 'claude-code';
  if (process.env.CURSOR_TRACE_ID) return 'cursor';
  return 'unknown';
}

module.exports = { detectEnv };
