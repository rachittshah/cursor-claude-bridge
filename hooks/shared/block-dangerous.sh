#!/usr/bin/env bash
# hooks/shared/block-dangerous.sh - cursor-claude-bridge
# PreToolUse(Bash|Shell): Block dangerous shell commands
set -euo pipefail

INPUT=$(cat)
CMD=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

if [ -z "$CMD" ]; then
  exit 0
fi

TOOL="unknown"
[ -n "${CLAUDE_SESSION_ID:-}" ] && TOOL="claude-code"
[ -n "${CURSOR_TRACE_ID:-}" ] && TOOL="cursor"

DANGEROUS_PATTERNS=(
  "rm -rf /"
  "rm -rf ~"
  "rm -rf \$HOME"
  "git push --force"
  "git push -f"
  "git reset --hard"
  "chmod -R 777"
  "sudo rm -rf"
  "dd if="
  "> /dev/sda"
  "mkfs"
  "DROP TABLE"
  "DROP DATABASE"
)

for pattern in "${DANGEROUS_PATTERNS[@]}"; do
  if echo "$CMD" | grep -qF "$pattern"; then
    jq -n \
      --arg reason "Blocked by cursor-claude-bridge ($TOOL): dangerous pattern detected: '$pattern'" \
      '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $reason}}'
    exit 0
  fi
done

exit 0
