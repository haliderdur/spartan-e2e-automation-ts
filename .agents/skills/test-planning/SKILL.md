---
name: test-planning
description: >-
  Stage 2 Test Planning & Coverage Gap Analysis skill. Audits existing Playwright
  specs against HANDOFF.md and requirements to design prioritized API, UI, and
  E2E test matrices with deterministic test data and cleanup plans.
---

# Test Planning & Coverage Gap Analysis (`test-planning`)

Use this skill in **Stage 2** (`test-planner` subagent) before authoring new tests.

## Steps
1. Read `HANDOFF.md`, `types/spartan.types.ts`, and existing spec files:
   - `tests/api/spartans.api.spec.ts`
   - `tests/ui/spartans.ui.spec.ts`
   - `tests/e2e/spartan.e2e.spec.ts`
2. Compare requested features or `HANDOFF.md` Section 6 next steps against existing test coverage across 4 dimensions:
   - **Positive CRUD & Search** (`@api`, `@ui`)
   - **Negative Validation & Error Contracts** (`400 BAD_REQUEST`, `404 NOT_FOUND`, `409 CONFLICT`, UI server-side error handling since forms lack HTML5 attributes)
   - **Boundary Values** (phone 10 vs 13 vs 9 vs 14 digits, blank/whitespace names, gender enum casing `Male`/`Female` vs `MALE`/`FEMALE`)
   - **Cross-Layer Journeys** (`@e2e` create in UI -> verify/mutate in API -> verify/delete in UI)
3. Specify exact fixture/cleanup ownership for every mutable test case (`createdSpartan` or `cleanupSpartanIds`).
4. Identify any missing methods or locators required in `pages/` or `utilities/spartan-api.client.ts`.
