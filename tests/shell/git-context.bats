#!/usr/bin/env bats

HOOK="$BATS_TEST_DIRNAME/../../hooks/shared/git-context.sh"

@test "outputs valid JSON with additionalContext when in a git repo" {
  run bash -c "cd $BATS_TEST_DIRNAME/../.. && bash '$HOOK' </dev/null"
  [ "$status" -eq 0 ]
  [[ "$output" == *"additionalContext"* ]]
  [[ "$output" == *"hookEventName"* ]]
}

@test "exits cleanly when not in a git repo" {
  run bash -c "cd /tmp && bash '$HOOK' </dev/null"
  [ "$status" -eq 0 ]
}
