# Playwright & TypeScript Conventions

Follow these rules whenever creating or modifying `pages/`, `fixtures/`, `utilities/`, `types/`, or `tests/`:

1. **Always Import From Custom Fixtures:**
   - Tests in `tests/` must import `{ expect, test } from '../../fixtures/spartan.fixture'`, never directly from `@playwright/test`.
2. **Test Data & Mandatory Cleanup:**
   - Use `generateSpartanData()`, `generatePartialSpartanData()`, `generateInvalidPhone()`, and `toUiGender()` in `utilities/test-data.ts`.
   - Seed mutable records via the `createdSpartan` fixture or register newly created IDs in `cleanupSpartanIds` so every test leaves the shared AUT clean.
3. **Page Object Model Boundaries:**
   - Page objects under `pages/` must extend `BasePage`, expose `readonly Locator` fields initialized in the constructor, and encapsulate user actions.
   - Keep test assertions (`expect(...)`) inside `tests/**/*.spec.ts`, not hidden inside page object action methods (structural `waitFor` in `open()` is allowed).
4. **Locator & Waiting Discipline:**
   - Prefer role-based locators (`getByRole`, `getByPlaceholder`) or stable IDs (`#genderSelect`, `#myTable`, `#view_spartan_{id}`).
   - Never use `page.waitForTimeout()` or arbitrary fixed sleeps.
   - Use `{ exact: true }` when headings or button labels can match multiple elements (e.g., `Home` vs `Spartan Home Page`).
5. **Project Tagging & Layering:**
   - Keep REST contract tests in `tests/api/*.spec.ts` (`@api`), UI page tests in `tests/ui/*.spec.ts` (`@ui`), and cross-layer API+UI journeys in `tests/e2e/*.spec.ts` (`@e2e`).
6. **Zero-Masking Healing Rule:**
   - When repairing tests, fix stale locators, test data collisions, or intentional contract updates only. If the AUT violates expected behavior, preserve the failing test as an `AUT_BUG` defect report rather than relaxing assertions.
