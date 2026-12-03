---
name: self-healing
description: >-
  Stage 5 Guardrailed Self-Healing skill. Diagnoses and repairs LOCATOR_DRIFT,
  TEST_DATA_ISSUE, or intentional CONTRACT_DRIFT in POMs and specs without
  masking genuine AUT defects.
---

# Guardrailed Self-Healing (`self-healing`)

Use this skill in **Stage 5** (`test-healer` subagent) ONLY when Stage 4 classifies failures as healable (`LOCATOR_DRIFT`, `TEST_DATA_ISSUE`, `COLD_START_OR_TRANSIENT`, or intentional `CONTRACT_DRIFT`).

## Guardrails
- **NEVER heal an `AUT_BUG`:** If live inspection shows the application itself violates expected behavior, abort edits, restore any diagnostic changes, and return `CANNOT_HEAL_AUT_BUG`.
- **Prefer POM Repairs:** Fix stale locators once inside `pages/*.page.ts` rather than patching individual specs.
- **No `waitForTimeout()`:** Replace timing issues with web-first assertions or response/URL waits.

## Steps
1. Read the Stage 4 triage entry, the failing spec, and the referenced POM or API client.
2. Verify live AUT state:
   - For API drift: run `npm run aut:check` and inspect `/v3/api-docs`.
   - For UI locator drift: inspect the rendered page/route via a focused Playwright snippet or error-context snapshot in `test-results/`.
3. Apply the minimal fix in `pages/`, `utilities/`, or `tests/`.
4. Run `npm run typecheck` and re-run the healed spec with `--retries=0` (`npx playwright test <spec> --retries=0`) to prove deterministic stability.
