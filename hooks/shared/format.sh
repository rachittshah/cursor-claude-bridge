#!/usr/bin/env bash
# hooks/shared/format.sh - cursor-claude-bridge
# PostToolUse(Write|Edit): Auto-format the changed file
set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

# Detect which AI tool is running this hook
TOOL="unknown"
[ -n "${CLAUDE_SESSION_ID:-}" ] && TOOL="claude-code"
[ -n "${CURSOR_TRACE_ID:-}" ] && TOOL="cursor"

if [ -z "$FILE_PATH" ] || [ ! -f "$FILE_PATH" ]; then
  exit 0
fi

EXT="${FILE_PATH##*.}"

case "$EXT" in
  js|ts|jsx|tsx|json|css|md)
    if command -v prettier &>/dev/null; then
      prettier --write "$FILE_PATH" &>/dev/null || true
    fi
    ;;
  py)
    if command -v ruff &>/dev/null; then
      ruff format "$FILE_PATH" &>/dev/null || true
    elif command -v black &>/dev/null; then
      black "$FILE_PATH" &>/dev/null || true
    fi
    ;;
  go)
    if command -v gofmt &>/dev/null; then
      gofmt -w "$FILE_PATH" &>/dev/null || true
    fi
    ;;
esac

exit 0
