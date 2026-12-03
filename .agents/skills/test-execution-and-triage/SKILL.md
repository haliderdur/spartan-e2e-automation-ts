---
name: test-execution-and-triage
description: >-
  Stage 4 Test Execution & Failure Triage skill. Warms up Render, runs Playwright
  projects or targeted specs, inspects test-results traces and outputs, and
  classifies failures into actionable healing vs AUT defect categories.
---

# Test Execution & Failure Triage (`test-execution-and-triage`)

Use this skill in **Stage 4** (`test-runner-triager` subagent) to run tests and diagnose failures.

## Steps
1. **Warm Up & Typecheck:**
   - Run `npm run aut:check` (or verify `GET /api/v2/hello` returns `200`) and `npm run typecheck`.
2. **Execute Playwright:**
   - Targeted: `npx playwright test <spec-path> -g "<test-name>"`
   - Layered: `npm run test:api`, `npm run test:ui`, or `npm run test:e2e`
   - Full suite: `npm test` (or `npm run test:json` for machine-readable breakdown)
3. **Classify Every Failure (if failed > 0):**
   - Read the failing line, expected vs received output, and any artifact paths in `test-results/`.
   - Assign exactly one classification:
     - `LOCATOR_DRIFT`: Selector timed out / strict-mode violation / DOM attribute changed while page still renders the feature.
     - `CONTRACT_DRIFT`: API status/field shape changed intentionally (confirm against `/v3/api-docs` via `npm run aut:check`).
     - `COLD_START_OR_TRANSIENT`: Initial Render wake-up timeout / `502` that passes on immediate retry.
     - `TEST_DATA_ISSUE`: Invalid Faker data, missing cleanup, or unexpected pre-existing data collision.
     - `AUT_BUG`: Server `500`, wrong business state, broken CRUD behavior, or failing assertion with valid request/locator.
4. **Emit Verdict:**
   - `ALL_PASSED`, `HEALABLE_FAILURES`, or `AUT_BUG_BLOCKER`.
