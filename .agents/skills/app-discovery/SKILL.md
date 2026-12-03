---
name: app-discovery
description: >-
  Stage 1 Application & API Contract Discovery skill. Warms up the Render-hosted
  Spartan AUT, inspects /v3/api-docs OpenAPI definitions, and detects schema or
  route drift against types/spartan.types.ts and HANDOFF.md.
---

# App & Contract Discovery (`app-discovery`)

Use this skill at **Stage 1** of the test automation lifecycle (or before debugging unexpected API/UI failures).

## Steps
1. Run the contract discovery script from the repository root:
   `npm run aut:check`
2. Review the script output for:
   - `GET /api/v2/hello` warmup latency and HTTP `200` status
   - Live OpenAPI endpoints under `/api/v2/...`
   - Any missing or new DTO properties on `SpartanDTO`, `SpartanPartialUpdateDTO`, `ResponseWrapper`, or `ExceptionWrapper` compared to `types/spartan.types.ts`
3. Read [HANDOFF.md](../../../HANDOFF.md) if you need verified UI routes (`/`, `/web/v2/spartans`, `/web/v2/spartans/add`, `/web/v2/spartans/{id}`, `/web/v2/spartans/edit/{id}`) and DOM selectors.
4. Report any detected drift clearly before Stage 2 (`test-planner`) designs new tests.
