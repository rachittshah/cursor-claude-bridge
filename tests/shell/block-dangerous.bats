#!/usr/bin/env bats

HOOK="$BATS_TEST_DIRNAME/../../hooks/shared/block-dangerous.sh"

@test "allows safe commands" {
  run bash -c 'echo '"'"'{"tool_input": {"command": "npm test"}}'"'"' | bash '"$HOOK"
  [ "$status" -eq 0 ]
}

@test "blocks rm -rf /" {
  run bash -c 'echo '"'"'{"tool_input": {"command": "rm -rf /"}}'"'"' | bash '"$HOOK"
  [ "$status" -eq 0 ]
  [[ "$output" == *"deny"* ]]
}

@test "blocks git push --force" {
  run bash -c 'echo '"'"'{"tool_input": {"command": "git push --force origin main"}}'"'"' | bash '"$HOOK"
  [ "$status" -eq 0 ]
  [[ "$output" == *"deny"* ]]
}

@test "handles empty command gracefully" {
  run bash -c 'echo '"'"'{"tool_input": {}}'"'"' | bash '"$HOOK"
  [ "$status" -eq 0 ]
}
