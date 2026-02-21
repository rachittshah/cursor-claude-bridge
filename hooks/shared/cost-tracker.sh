#!/usr/bin/env bash
# hooks/shared/cost-tracker.sh - cursor-claude-bridge
# Stop: Log session info to .claude/cache/costs.log
set -euo pipefail

INPUT=$(cat)
SESSION_ID=$(echo "$INPUT" | jq -r '.session_id // "unknown"')
TRANSCRIPT_PATH=$(echo "$INPUT" | jq -r '.transcript_path // empty')

LOG_DIR="${CLAUDE_PROJECT_DIR:-$PWD}/.claude/cache"
mkdir -p "$LOG_DIR"
LOG_FILE="$LOG_DIR/costs.log"

TOOL="unknown"
[ -n "${CLAUDE_SESSION_ID:-}" ] && TOOL="claude-code"
[ -n "${CURSOR_TRACE_ID:-}" ] && TOOL="cursor"

TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
BYTES="unknown"

if [ -n "$TRANSCRIPT_PATH" ] && [ -f "$TRANSCRIPT_PATH" ]; then
  BYTES=$(wc -c < "$TRANSCRIPT_PATH" | tr -d ' ')
fi

echo "$TIMESTAMP | tool=$TOOL | session=$SESSION_ID | transcript_bytes=$BYTES" >> "$LOG_FILE"
exit 0
