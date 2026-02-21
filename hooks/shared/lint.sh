#!/usr/bin/env bash
# hooks/shared/lint.sh - cursor-claude-bridge
# PostToolUse(Write|Edit): Run linter on changed file, feed result back to AI
set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ] || [ ! -f "$FILE_PATH" ]; then
  exit 0
fi

TOOL="unknown"
[ -n "${CLAUDE_SESSION_ID:-}" ] && TOOL="claude-code"
[ -n "${CURSOR_TRACE_ID:-}" ] && TOOL="cursor"

EXT="${FILE_PATH##*.}"
LINT_OUTPUT=""
LINT_EXIT=0

case "$EXT" in
  js|ts|jsx|tsx)
    if command -v eslint &>/dev/null; then
      LINT_OUTPUT=$(eslint --no-ignore "$FILE_PATH" 2>&1) || LINT_EXIT=$?
    fi
    ;;
  py)
    if command -v ruff &>/dev/null; then
      LINT_OUTPUT=$(ruff check "$FILE_PATH" 2>&1) || LINT_EXIT=$?
    elif command -v flake8 &>/dev/null; then
      LINT_OUTPUT=$(flake8 "$FILE_PATH" 2>&1) || LINT_EXIT=$?
    fi
    ;;
  sh|bash)
    if command -v shellcheck &>/dev/null; then
      LINT_OUTPUT=$(shellcheck "$FILE_PATH" 2>&1) || LINT_EXIT=$?
    fi
    ;;
  *)
    exit 0
    ;;
esac

if [ $LINT_EXIT -ne 0 ] && [ -n "$LINT_OUTPUT" ]; then
  TRUNCATED=$(echo "$LINT_OUTPUT" | head -50)
  jq -n --arg reason "Linting failed for $FILE_PATH (cursor-claude-bridge, tool=$TOOL):\n$TRUNCATED" \
    '{"decision": "block", "reason": $reason}'
  exit 0
fi

exit 0
