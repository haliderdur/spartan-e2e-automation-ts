# Spartan E2E Automation — Antigravity Agent Constitution

This repository is a Playwright + TypeScript Page Object Model (POM) E2E automation framework targeting the Spartan application (`https://spartan-app-new-nonsecure.onrender.com/`), integrated with **Antigravity CLI (`agy`)** subagents and skills for end-to-end test automation lifecycle execution.

## 1. Repository Architecture
- `pages/` — Page Object Model classes extending `BasePage`:
  - `base.page.ts`, `home.page.ts`, `spartans-list.page.ts`, `add-spartan.page.ts`, `view-spartan.page.ts`, `edit-spartan.page.ts`
- `fixtures/spartan.fixture.ts` — Custom `test` & `expect` exposing POMs, `spartanApi` (`SpartanApiClient`), `createdSpartan`, and `cleanupSpartanIds`
- `utilities/` — `env.config.ts`, `spartan-api.client.ts`, `test-data.ts`
- `types/spartan.types.ts` — DTOs (`SpartanDTO`, `SpartanPayload`, `SpartanPartialUpdateDTO`, `ResponseWrapper`, `ExceptionWrapper`)
- `tests/api/`, `tests/ui/`, `tests/e2e/` — Layered test suites (`@api`, `@ui`, `@e2e`)
- `global-setup.ts` — Warms up Render host via `GET /api/v2/hello`
- `HANDOFF.md` — Authoritative application analysis, DOM selectors, OpenAPI schemas, and live quirks
- `usage.md` — First-time user guide for running the agentic test automation lifecycle

## 2. Critical Spartan AUT Rules (Always Enforce)
1. **Gender Casing Mismatch:**
   - REST API (`SpartanDTO`, `SpartanPartialUpdateDTO`) and `GET /api/v2/spartans/search` use `'Male' | 'Female'`.
   - Web Data filter `<select id="gender">` uses `'Male' | 'Female'`.
   - Add/Edit form `<select id="genderSelect">`, View `#gender`, and `#myTable` rows use `'MALE' | 'FEMALE'` (use `toUiGender()` from `utilities/test-data.ts`).
2. **Home Heading Strict Mode:**
   - Navbar renders `<h2>Spartan Home Page</h2>` alongside `<h1>Home</h1>`. Always locate via `page.getByRole('heading', { name: 'Home', exact: true })`.
3. **API Error Schema Format:**
   - `400` validation responses return Spring `HttpStatus` enum names in `ExceptionWrapper.httpStatus` (e.g., `'BAD_REQUEST'`), not `'400 BAD_REQUEST'`.
4. **Large Unpaginated Table (`#myTable`):**
   - `/web/v2/spartans` renders 1,450+ rows at once. Always use ID-scoped selectors (`#view_spartan_{id}`, `#edit_spartan_{id}`, `#delete_spartan_{id}`) instead of iterating rows in the browser.
5. **No HTML5 Client-Side Validation:**
   - Add/Edit inputs have no `required`, `pattern`, `minlength`, or `maxlength` attributes; negative UI validation relies on server handling.
6. **Direct GET Delete (No Confirmation Modal):**
   - Clicking `#delete_spartan_{id}` navigates immediately to `/web/v2/spartans/delete/{id}`. Never delete pre-existing Spartans; always seed via `createdSpartan` or push IDs into `cleanupSpartanIds`.
7. **Render Cold-Start Warmup:**
   - Idle Render instances sleep; run `npm run aut:check` or hit `GET /api/v2/hello` before diagnosing timeout failures.

## 3. Agentic Test Automation Lifecycle (`test-automation-lifecycle`)
When asked to automate features, expand test coverage, heal failing tests, or deliver PR-ready tests, use the **`test-automation-lifecycle`** skill (`.agents/skills/test-automation-lifecycle/SKILL.md`), which orchestrates:
- `test-planner` (`.agents/agents/test-planner.md`) — Stage 2: Test Planning & Coverage Gap Analysis
- `pom-and-test-author` (`.agents/agents/pom-and-test-author.md`) — Stage 3: POM, Client & Test Authoring
- `test-runner-triager` (`.agents/agents/test-runner-triager.md`) — Stage 4: Execution & Failure Triage
- `test-healer` (`.agents/agents/test-healer.md`) — Stage 5: Guardrailed Self-Healing (non-AUT failures only)
- `qa-reviewer` (`.agents/agents/qa-reviewer.md`) — Stage 6: QA & Diff Review Gate
- `pr-creator` (`.agents/agents/pr-creator.md`) — Stage 7: Feature Branch, Commit, Push & GitHub PR Creation

## 4. Mandatory Quality Gates
- Never claim TypeScript changes compile without running `npm run typecheck`.
- Never claim tests pass without running the affected Playwright project/spec after the final edit.
- Never weaken assertions or skip tests to hide a genuine `AUT_BUG`.
