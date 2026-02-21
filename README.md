# cursor-claude-bridge

Shared hooks library for Claude Code and Cursor IDE — write hooks once, run in both.

[![CI](https://github.com/rachitt/cursor-claude-bridge/actions/workflows/ci.yml/badge.svg)](https://github.com/rachitt/cursor-claude-bridge/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## Install

```bash
# One-time use (no global install needed)
npx cursor-claude-bridge init

# Or install globally
npm install -g cursor-claude-bridge
ccb init
```

## What it does

- Copies 6 pre-built hook scripts to `.claude/hooks/` in your project
- Writes `.claude/settings.json` with hook configuration (Claude Code reads this natively)
- Writes `.cursor/hooks.json` with Cursor's tool-name mapping (`Bash` → `Shell`)

## Hook Scripts

| Hook | Event | What it does |
|------|-------|--------------|
| `lint.sh` | PostToolUse (Write/Edit) | Runs ESLint, ruff, flake8, or shellcheck on the changed file; blocks the turn if linting fails |
| `format.sh` | PostToolUse (Write/Edit) | Auto-formats with prettier, ruff, black, or gofmt based on file extension |
| `test-watcher.sh` | PostToolUse (Write/Edit) async | Runs the project's test suite after every file edit; reports pass/fail back to the AI |
| `git-context.sh` | SessionStart | Injects current branch, last 5 commits, and working tree status into the AI's context |
| `block-dangerous.sh` | PreToolUse (Bash/Shell) | Blocks destructive commands: `rm -rf /`, `git push --force`, `DROP TABLE`, etc. |
| `cost-tracker.sh` | Stop | Appends session info (tool, session ID, transcript bytes) to `.claude/cache/costs.log` |

## CLI Options

```bash
ccb init [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `--overwrite` | `false` | Overwrite existing hook scripts in `.claude/hooks/` |
| `--no-cursor` | — | Skip writing `.cursor/hooks.json` |
| `--no-claude` | — | Skip writing `.claude/settings.json` |
| `-q, --quiet` | `false` | Suppress installation output |

```bash
ccb list   # List all available hook scripts
ccb --help # Show all commands
```

## Environment Detection

Hooks detect which IDE is running them and adapt behavior accordingly:

```js
// In your own hook scripts or Node.js code:
const { detectEnv } = require('cursor-claude-bridge');

const env = detectEnv();
// Returns: 'claude-code' | 'cursor' | 'unknown'
// Claude Code sets CLAUDE_SESSION_ID
// Cursor sets CURSOR_TRACE_ID
```

In shell scripts:

```bash
TOOL="unknown"
[ -n "${CLAUDE_SESSION_ID:-}" ] && TOOL="claude-code"
[ -n "${CURSOR_TRACE_ID:-}" ] && TOOL="cursor"
```

## How Cursor reads Claude Code hooks

Cursor IDE reads `.claude/settings.json` natively and executes hooks at the same lifecycle events as Claude Code. The key difference is tool names: Claude Code uses `Bash`, Cursor uses `Shell`. The `.cursor/hooks.json` file maps these correctly so your hooks fire in both IDEs without modification.

Reference: [Cursor Hook Documentation](https://docs.cursor.com/context/hooks)

## Customizing Hooks

After running `ccb init`, hook scripts live in `.claude/hooks/` inside your project. Edit them freely — they are yours. Re-running `ccb init` will not overwrite your changes (use `--overwrite` to force a reset to defaults).

```bash
# Edit the linter hook for your project
vim .claude/hooks/lint.sh

# Reset a hook to the default
ccb init --overwrite
```

## Programmatic API

```js
const {
  runInit,           // Run full init for a project directory
  installHooks,      // Copy hook scripts to .claude/hooks/
  writeClaudeSettings, // Write/merge .claude/settings.json
  writeCursorHooks,  // Write/merge .cursor/hooks.json
  mergeHooks,        // Merge two hook config objects without data loss
  detectEnv,         // Detect 'claude-code' | 'cursor' | 'unknown'
} = require('cursor-claude-bridge');

await runInit('/path/to/project', { quiet: true, overwrite: false });
```

## Requirements

- Node.js >= 18
- `jq` (pre-installed on macOS; `apt-get install jq` on Linux)

## License

MIT
