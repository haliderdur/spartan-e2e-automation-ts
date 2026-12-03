# First-Time User Guide — Spartan Agentic E2E Automation Framework

Welcome to `spartan-e2e-automation-ts`. This framework combines a **Playwright + TypeScript Page Object Model (POM)** suite with **Antigravity CLI (`agy`)** custom subagents, modular skills, and workspace rules so you can automate the **full 7-stage test automation lifecycle**—from application discovery through Pull Request creation.

---

## 1. Prerequisites

Ensure the following are installed on your machine:

1. **Node.js `>= 22`** and `npm`
2. **Playwright Chromium** (installed via `npx playwright install chromium`)
3. **Antigravity CLI (`agy`)** authenticated and available on `PATH` (`agy --help`)
4. **Git & GitHub CLI (`gh`)** authenticated for Stage 7 PR creation (`gh auth status`)

---

## 2. First-Time Setup

Run these commands once from the repository root (`spartan-e2e-automation-ts`):

```powershell
# 1. Install Node dependencies
npm ci

# 2. Install Playwright Chromium browser
npx playwright install chromium

# 3. Create your local .env from template (if not already present)
Copy-Item .env.example .env -ErrorAction SilentlyContinue

# 4. Verify Render warmup & OpenAPI contract parity
npm run aut:check

# 5. Verify TypeScript & baseline tests
npm run typecheck
npm test

# 6. Verify Antigravity CLI discovers all 6 workspace subagents
agy agent
```

You should see the 6 specialized agents registered from `.agents/agents/`:
- `test-planner` (Stage 2)
- `pom-and-test-author` (Stage 3)
- `test-runner-triager` (Stage 4)
- `test-healer` (Stage 5)
- `qa-reviewer` (Stage 6)
- `pr-creator` (Stage 7)

---

## 3. Visualize & Review the Workflow Architecture

Before running your first agentic lifecycle, open the interactive architecture visualizer in any browser:

- File: [architecture.html](file:///C:/Users/Lenovo/.vscode/spartan-e2e-automation-ts/.agents/skills/test-automation-lifecycle/architecture.html)

In the visualizer, you can:
- Click any stage box (**Stages 1–7** or the **AUT Bug Halt** path) to inspect inputs, outputs, owner subagent, and exit gates.
- Review the **Data & Artifact Flow** diagram and **Least-Privilege Tool Matrix**.
- Toggle Light/Dark mode and check Spartan-specific guardrails (`Male`/`Female` vs `MALE`/`FEMALE` casing, `#myTable` scale, direct delete safety, Render cold-start warmup).

---

## 4. Running the Full 7-Stage Lifecycle (`test-automation-lifecycle`)

### Option A: Interactive Antigravity CLI (`agy`) — Recommended
1. Open PowerShell in the repo root and launch Antigravity CLI:
   ```powershell
   agy
   ```
2. Ask the orchestrator to run `test-automation-lifecycle` on your goal. Examples:
   - **Expand negative & boundary coverage:**
     > `Use test-automation-lifecycle to design, implement, run, QA-review, and open a PR for negative API validation and boundary phone-length tests from HANDOFF.md.`
   - **Add a new E2E feature suite:**
     > `Run test-automation-lifecycle to add end-to-end tests covering Spartan search edge cases across API and Web Data UI, and prepare a PR.`
   - **Heal a broken suite safely:**
     > `Use test-automation-lifecycle starting at Stage 4 to run npm test, triage failures, heal any locator drift (never mask AUT bugs), and open a PR if fixes are needed.`

3. **What happens automatically:**
   - **Stage 1 (`app-discovery`):** Runs `npm run aut:check` to wake Render and check `/v3/api-docs` against `types/spartan.types.ts`.
   - **Stage 2 (`test-planner`):** Audits existing tests and outputs a prioritized `@api`/`@ui`/`@e2e` test matrix + cleanup plan.
   - **Stage 3 (`pom-and-test-author`):** Implements POMs, API helpers, Faker data, and specs, then passes `npm run typecheck`.
   - **Stage 4 (`test-runner-triager`):** Runs Playwright, inspects traces in `test-results/`, and classifies any failures.
   - **Stage 5 (`test-healer`, if needed):** Fixes `LOCATOR_DRIFT` / `TEST_DATA_ISSUE` (up to 2 cycles) and re-runs with `--retries=0`. Halts immediately if an `AUT_BUG` is found!
   - **Stage 6 (`qa-reviewer`):** Performs a read-only diff & conventions audit before unlocking PR creation.
   - **Stage 7 (`pr-creator`):** Asks for your confirmation, creates a feature branch, commits changes, pushes to `origin`, and opens a GitHub PR via `gh pr create`.

### Option B: One-Command PowerShell Wrapper
You can trigger the full lifecycle or an individual stage directly from PowerShell using [scripts/agy-lifecycle.ps1](file:///C:/Users/Lenovo/.vscode/spartan-e2e-automation-ts/scripts/agy-lifecycle.ps1):

```powershell
# Full Stage 1 -> 7 lifecycle
.\scripts\agy-lifecycle.ps1 -Stage full -Task "Add negative validation tests for POST and PUT /api/v2/spartans"

# Or run a single specialist stage
.\scripts\agy-lifecycle.ps1 -Stage discover
.\scripts\agy-lifecycle.ps1 -Stage plan -Task "Find missing UI validation scenarios"
.\scripts\agy-lifecycle.ps1 -Stage triage -Task "Run UI suite and classify failures"
```

---

## 5. Invoking Individual Subagents Directly

Inside an interactive `agy` session:
- Type `/agents` to inspect or switch to any workspace agent (`test-planner`, `pom-and-test-author`, `test-runner-triager`, `test-healer`, `pr-creator`).
- Or launch a single specialist straight from your terminal:

```powershell
agy --agent test-planner -p "Audit coverage gaps against HANDOFF.md Section 6"
agy --agent test-runner-triager -p "Run npm run test:ui and summarize results"
agy --agent test-healer -p "Inspect and fix any locator drift in pages/spartans-list.page.ts"
```

---

## 6. Project Customizations Reference

| Component | Path | Purpose |
| :--- | :--- | :--- |
| Root Constitution | `AGENTS.md` | Always-on Spartan AUT quirks & lifecycle roster |
| Coding Rules | `.agents/rules/playwright-conventions.md` | Playwright POM, fixture cleanup & assertion rules |
| Orchestrator Skill | `.agents/skills/test-automation-lifecycle/SKILL.md` | Stage 1–7 coordinator runbook |
| Visual Architecture | `.agents/skills/test-automation-lifecycle/architecture.html` | Interactive SVG flowcharts & review UI |
| Stage Skills | `.agents/skills/<stage>/SKILL.md` | Progressive-disclosure runbooks for Stages 1–7 |
| Subagents | `.agents/agents/*.md` | 6 role-isolated agents with least-privilege tools |
| Session Hook | `.agents/hooks.json` | Session-start orientation reminder |
| Contract Script | `scripts/check-aut-contract.mjs` | Render warmup + `/v3/api-docs` parity checker |

---

## 7. Troubleshooting

- **Render Cold-Start Timeouts:**
  - The AUT runs on Render free/idle hosting and can sleep when idle. Always run `npm run aut:check` first or rely on `global-setup.ts` (`WARMUP_TIMEOUT=60000` in `.env`).
- **PR Creation Fails in Stage 7:**
  - Run `gh auth status` to verify your GitHub CLI token is logged in and has repo scope for `haliderdur/spartan-e2e-automation-ts`.
- **Subagent Not Listed in `agy agent`:**
  - Confirm you launched `agy` from inside `spartan-e2e-automation-ts` (or a subdirectory of it) so Antigravity discovers `.agents/agents/*.md`.
- **Self-Healing Halted with `AUT_BUG_BLOCKER`:**
  - This is intentional! When the application itself is broken, `test-healer` refuses to weaken assertions. Inspect the Playwright HTML report (`npm run report`) and traces in `test-results/` to log the application bug.
