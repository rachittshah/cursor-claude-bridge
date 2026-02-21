#!/usr/bin/env bash
# hooks/shared/test-watcher.sh - cursor-claude-bridge
# PostToolUse(Write|Edit) ASYNC: Run test suite after file change, report back
set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

EXT="${FILE_PATH##*.}"
case "$EXT" in
  js|ts|jsx|tsx|py|go|rs|rb) ;;
  *) exit 0 ;;
esac

RESULT=""
EXIT_CODE=0

if [ -f "package.json" ] && command -v npm &>/dev/null; then
  RESULT=$(timeout 60 npm test --silent 2>&1) || EXIT_CODE=$?
elif [ -f "pyproject.toml" ] || [ -f "setup.py" ]; then
  RESULT=$(timeout 60 python -m pytest --tb=short -q 2>&1) || EXIT_CODE=$?
else
  exit 0
fi

if [ $EXIT_CODE -eq 0 ]; then
  echo '{"systemMessage": "Tests passed after file change."}'
else
  MSG=$(echo "$RESULT" | head -20)
  jq -n --arg msg "Tests failed after editing $FILE_PATH:\n$MSG" '{"systemMessage": $msg}'
fi

exit 0
