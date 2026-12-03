param(
  [ValidateSet('full', 'discover', 'plan', 'author', 'triage', 'heal', 'review', 'pr')]
  [string]$Stage = 'full',

  [Parameter(Mandatory = $false)]
  [string]$Task = 'Audit HANDOFF.md Section 6 coverage gaps and automate high-priority negative validation tests across API and UI.'
)

$ErrorActionPreference = 'Stop'

switch ($Stage) {
  'discover' {
    npm run aut:check
    exit $LASTEXITCODE
  }
  'plan' {
    agy --agent test-planner -p "Follow the test-planning skill for this goal: $Task"
  }
  'author' {
    agy --agent pom-and-test-author -p "Follow the test-authoring skill to implement this task: $Task"
  }
  'triage' {
    agy --agent test-runner-triager -p "Follow the test-execution-and-triage skill to run Playwright and classify any failures. Scope: $Task"
  }
  'heal' {
    agy --agent test-healer -p "Follow the self-healing skill to diagnose and fix healable test failures without masking AUT bugs. Context: $Task"
  }
  'review' {
    agy --agent qa-reviewer -p "Audit git diff, conventions, and verification results before PR creation."
  }
  'pr' {
    agy --agent pr-creator -p "Follow the pr-creation skill to package approved changes into a feature branch and GitHub PR. Context: $Task"
  }
  'full' {
    agy -p "Activate the test-automation-lifecycle skill and orchestrate Stages 1 through 7 for this goal (pause and ask before pushing/opening a PR in Stage 7): $Task"
  }
}
