---
name: test-automation-lifecycle
description: >-
  End-to-end orchestrator skill for the Spartan test automation lifecycle.
  Use this skill whenever the user wants to automate new test coverage,
  run discovery-to-PR workflows, heal failing Playwright suites, or deliver
  PR-ready API/UI/E2E tests using specialized subagents from Stage 1 through
  Stage 7 PR creation.
---

# Test Automation Lifecycle Orchestrator (`test-automation-lifecycle`)

This skill turns the main Antigravity agent into the **Lifecycle Coordinator** for `spartan-e2e-automation-ts`. You delegate specialized stages to the workspace subagents under `.agents/agents/`, enforce strict stage gates, and drive a task from **Stage 1 (App Discovery)** all the way to **Stage 7 (GitHub Pull Request Creation)**.

> Visual reference: Open [architecture.html](./architecture.html) in a browser for interactive flowcharts, stage handoff contracts, and permission matrices.

---

## Stage Roster & Subagent Mapping

| Stage | Name | Owner (`TypeName` / Skill) | Gate / Exit Criteria |
| :--- | :--- | :--- | :--- |
| **1** | App & Contract Discovery | Coordinator + `app-discovery` skill | Render warm + `/v3/api-docs` parity verified (`npm run aut:check`) |
| **2** | Test Planning & Gap Analysis | `test-planner` subagent | Prioritized `@api`/`@ui`/`@e2e` matrix + POM gaps + cleanup plan |
| **3** | POM, Client & Test Authoring | `pom-and-test-author` subagent | Code implemented + `npm run typecheck` passes |
| **4** | Execution & Failure Triage | `test-runner-triager` subagent | Suites executed; verdict is `ALL_PASSED`, `HEALABLE_FAILURES`, or `AUT_BUG_BLOCKER` |
| **5** | Guardrailed Self-Healing *(conditional)* | `test-healer` subagent | Non-`AUT_BUG` failures fixed (`--retries=0` green); **max 2 heal cycles** |
| **6** | QA & Diff Review Gate | `qa-reviewer` subagent | Read-only audit returns `APPROVED` with post-edit test proof |
| **7** | Branch, Commit, Push & PR | `pr-creator` subagent | User confirms push/PR -> feature branch pushed + `gh pr create` URL returned |

---

## Orchestration Procedure

### Stage 1 — App & Contract Discovery
1. Run `npm run aut:check` (or read `HANDOFF.md` and run `node scripts/check-aut-contract.mjs`).
2. Confirm the Render host responds to `GET /api/v2/hello` and note any OpenAPI schema or route drift relative to `types/spartan.types.ts` and `HANDOFF.md`.
3. If the task is strictly a pure refactor or documentation update, skip Stage 1 live discovery only if justified; otherwise always warm up and verify the contract first.

### Stage 2 — Test Planning & Gap Analysis
1. Invoke `test-planner` via `invoke_subagent`:
   - `TypeName: "test-planner"`, `Role: "Stage 2 Test Planner"`
   - Pass the user's goal, Stage 1 discovery output, and ask for a structured Test Plan Matrix (`@api`, `@ui`, `@e2e`), POM/client gaps, and cleanup strategy.
2. Review the returned plan for completeness (positive, negative, boundary, cross-layer E2E, and Spartan AUT quirks).
   - *Optional interactive checkpoint:* If the user asked to approve test scenarios before coding, share the matrix and wait for confirmation.

### Stage 3 — POM, Client & Test Authoring
1. Invoke `pom-and-test-author` via `invoke_subagent`:
   - `TypeName: "pom-and-test-author"`, `Role: "Stage 3 Test Author"`
   - Pass the Stage 2 Test Plan Matrix and instruct it to follow `.agents/skills/test-authoring/SKILL.md` and `.agents/rules/playwright-conventions.md`.
   - *Parallel option:* For large multi-layer additions spanning independent `api`, `ui`, and `e2e` files, you may use `run_workflow` with `workspace: "branch"` or shard sequentially through `pom-and-test-author` after shared `types/` + `pages/` edits land.
2. Confirm `pom-and-test-author` reports `npm run typecheck` passing.

### Stage 4 — Test Execution & Failure Triage
1. Invoke `test-runner-triager` via `invoke_subagent`:
   - `TypeName: "test-runner-triager"`, `Role: "Stage 4 Test Triager"`
   - Specify the exact target project/spec(s) created or modified in Stage 3 plus regression smoke (`npm test` before Stage 6/7).
2. Inspect `Overall Verdict`:
   - **`ALL_PASSED`** -> Proceed directly to **Stage 6**.
   - **`HEALABLE_FAILURES`** (`LOCATOR_DRIFT`, `TEST_DATA_ISSUE`, `COLD_START_OR_TRANSIENT`, or intentional `CONTRACT_DRIFT`) -> Proceed to **Stage 5**.
   - **`AUT_BUG_BLOCKER`** -> **HALT** PR creation immediately. Report the defect, failing test location, and `test-results/` trace path to the user.

### Stage 5 — Guardrailed Self-Healing Loop (Max 2 Cycles)
1. Invoke `test-healer` via `invoke_subagent`:
   - `TypeName: "test-healer"`, `Role: "Stage 5 Test Healer"`
   - Pass the Stage 4 Per-Failure Triage Table.
2. If `test-healer` returns `CANNOT_HEAL_AUT_BUG`, stop the PR pipeline and present the AUT defect report to the user.
3. If `test-healer` returns `HEALED`, re-run **Stage 4** (`test-runner-triager`) across the full impacted scope (`npm test` if ready for PR) to verify no regressions were introduced.
4. **Circuit Breaker:** Never run more than **2** Stage 5 -> Stage 4 heal cycles in a single task. If still failing after 2 cycles, escalate to the user with triage logs.

### Stage 6 — QA & Diff Review Gate
1. Invoke `qa-reviewer` via `invoke_subagent`:
   - `TypeName: "qa-reviewer"`, `Role: "Stage 6 QA Reviewer"`
   - Pass the list of modified files and Stage 4 post-final-edit test counts.
2. If `qa-reviewer` returns **`CHANGES_REQUESTED`**, send the exact blocking items back to `pom-and-test-author` (Stage 3), then re-verify via Stage 4 (`test-runner-triager`) and Stage 6 (`qa-reviewer`).
3. Only proceed to **Stage 7** once `qa-reviewer` returns **`APPROVED`**.

### Stage 7 — Branch, Commit, Push & GitHub PR Creation
1. **Safety Confirmation Gate:** Unless the user explicitly instructed full auto-PR in their prompt, briefly confirm the target branch name, commit summary, and PR title/body with the user before pushing to `origin` and opening the PR.
2. Once confirmed, invoke `pr-creator` via `invoke_subagent`:
   - `TypeName: "pr-creator"`, `Role: "Stage 7 PR Creator"`
   - Pass the approved file list, Stage 4 test verification counts, and Stage 6 approval summary.
3. Return the created branch name, commit SHA, and clickable GitHub PR URL to the user.
