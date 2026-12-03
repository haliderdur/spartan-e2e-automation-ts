# Spartan E2E Automation Framework (Playwright + TypeScript)

End-to-end UI and API test automation framework for the Spartan application (`https://spartan-app-new-nonsecure.onrender.com/`), built with Playwright, TypeScript, Page Object Model (POM), Faker, and `.env` configuration.

## Project Structure

```text
├── fixtures/
│   └── spartan.fixture.ts       # Custom Playwright fixtures (POMs, API client, auto-cleanup)
├── pages/
│   ├── base.page.ts             # Shared page navigation & base helpers
│   ├── home.page.ts             # Home page (/)
│   ├── spartans-list.page.ts    # Web Data table & client-side search (/web/v2/spartans)
│   ├── add-spartan.page.ts      # Add Spartan form (/web/v2/spartans/add)
│   ├── view-spartan.page.ts     # View Spartan details (/web/v2/spartans/{id})
│   └── edit-spartan.page.ts     # Edit Spartan form (/web/v2/spartans/edit/{id})
├── tests/
│   ├── api/spartans.api.spec.ts # REST API tests (/api/v2/spartans/*, /api/v2/hello)
│   ├── ui/spartans.ui.spec.ts   # Web Data UI tests
│   └── e2e/spartan.e2e.spec.ts  # Cross-layer UI + API end-to-end journeys
├── types/
│   └── spartan.types.ts         # TypeScript DTOs & OpenAPI response/error wrappers
├── utilities/
│   ├── env.config.ts            # .env loader and typed configuration
│   ├── spartan-api.client.ts    # Playwright APIRequestContext client
│   └── test-data.ts             # Faker-based test data generators
├── global-setup.ts              # Render cold-start warmup via GET /api/v2/hello
├── playwright.config.ts         # Playwright configuration & projects (api, ui, e2e)
├── tsconfig.json
├── .env.example
└── HANDOFF.md                   # Detailed application analysis & observations
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   npx playwright install chromium
   ```
2. Configure environment variables:
   - Copy `.env.example` to `.env` and adjust `BASE_URL` or timeouts if needed.

## Running Tests

- Run all tests (API + UI + E2E): `npm test`
- Run API tests only: `npm run test:api`
- Run UI tests only: `npm run test:ui`
- Run E2E tests only: `npm run test:e2e`
- Run in headed mode: `npm run test:headed`
- Typecheck TypeScript: `npm run typecheck`
- Open HTML report: `npm run report`
- Check AUT warmup & OpenAPI contract parity: `npm run aut:check`

## Agentic Test Automation Lifecycle (Antigravity CLI)

This framework includes built-in **Antigravity CLI (`agy`)** rules, 6 specialized subagents, lifecycle skills, and an interactive architecture diagram to automate the test lifecycle from **Stage 1 (App Discovery)** through **Stage 7 (GitHub PR Creation)**:

- **First-Time User Guide:** [usage.md](./usage.md)
- **Orchestrator Skill:** [.agents/skills/test-automation-lifecycle/SKILL.md](./.agents/skills/test-automation-lifecycle/SKILL.md)
- **Visual Architecture & Flowcharts:** [.agents/skills/test-automation-lifecycle/architecture.html](./.agents/skills/test-automation-lifecycle/architecture.html)
- **Workspace Rules & Subagents:** [AGENTS.md](./AGENTS.md), `.agents/rules/`, `.agents/agents/`
