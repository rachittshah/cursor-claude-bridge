#!/usr/bin/env bash
# hooks/shared/git-context.sh - cursor-claude-bridge
# SessionStart: Inject git branch + recent commits as AI context
set -euo pipefail

# Drain stdin to prevent SIGPIPE when Claude Code pipes JSON to this hook
INPUT=$(cat) || true

if ! command -v git &>/dev/null || ! git rev-parse --git-dir &>/dev/null 2>&1; then
  exit 0
fi

BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")
LOG=$(git log --oneline -5 2>/dev/null || echo "")
STATUS=$(git status --short 2>/dev/null | head -20 || echo "")

CONTEXT="## Git Context (cursor-claude-bridge)
Branch: $BRANCH
Recent commits:
$LOG"

if [ -n "$STATUS" ]; then
  CONTEXT="$CONTEXT
Working tree changes:
$STATUS"
fi

jq -n --arg ctx "$CONTEXT" \
  '{hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $ctx}}'
exit 0
