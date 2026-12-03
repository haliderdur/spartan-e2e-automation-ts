---
name: test-authoring
description: >-
  Stage 3 Playwright + TypeScript POM & Test Authoring skill. Guides clean
  implementation of types, API client methods, Page Objects, test data helpers,
  and Playwright specs with mandatory cleanup and typecheck verification.
---

# POM & Test Authoring (`test-authoring`)

Use this skill in **Stage 3** (`pom-and-test-author` subagent) to implement an approved Stage 2 test plan.

## Steps
1. **Inspect Existing Abstractions First:**
   - Read `fixtures/spartan.fixture.ts`, `utilities/spartan-api.client.ts`, `utilities/test-data.ts`, and the relevant `pages/*.page.ts`.
2. **Implement Bottom-Up:**
   - Update `types/spartan.types.ts` only if new OpenAPI fields/params are needed.
   - Add reusable API methods to `SpartanApiClient` and data generators to `utilities/test-data.ts`.
   - Extend `pages/*.page.ts` with `readonly Locator` fields and assertion-free action methods.
   - Register any new page objects in `fixtures/spartan.fixture.ts`.
3. **Write Layered Specs (`tests/api/`, `tests/ui/`, `tests/e2e/`):**
   - Import `{ expect, test }` from `../../fixtures/spartan.fixture`.
   - Keep `@api`, `@ui`, or `@e2e` tags in `test.describe(...)` titles.
   - Ensure every created Spartan uses `createdSpartan` or pushes its ID into `cleanupSpartanIds`.
   - Honor Spartan quirks: `toUiGender()`, exact `Home` heading, ID-scoped `#myTable` selectors, `ExceptionWrapper.httpStatus === 'BAD_REQUEST'`.
4. **Compile Gate:**
   - Run `npm run typecheck` and confirm exit code `0`.
