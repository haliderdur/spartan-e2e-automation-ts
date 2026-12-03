---
name: pr-creation
description: >-
  Stage 7 Branch, Commit, Push & GitHub PR Creation skill. Packages Stage 6
  approved automation changes onto a feature branch, pushes to origin over HTTPS,
  and opens a structured Pull Request with gh CLI.
---

# Git Branch, Push & PR Creation (`pr-creation`)

Use this skill in **Stage 7** (`pr-creator` subagent) only after Stage 6 (`qa-reviewer`) returns `APPROVED`.

## Steps
1. **Verify Clean Gate & Working Tree:**
   - Run `git status` and `git branch --show-current`.
   - Confirm no untracked temporary files, `.env`, `playwright-report/`, or `test-results/` files are staged.
2. **Create or Verify Feature Branch:**
   - If on `main` or `master`, create a dedicated branch:
     `git checkout -b test/<short-kebab-topic>`
3. **Commit Changes:**
   - Stage intended files explicitly (`git add pages/ tests/ ...`) and commit with a clear message (e.g., `test: add negative validation coverage and agentic lifecycle`).
4. **Push & Open Pull Request (with Confirmation Gate):**
   - Push over HTTPS: `git push -u origin <branch>`
   - Create PR via `gh` CLI (always include `-R haliderdur/spartan-e2e-automation-ts` and never pipe/redirect `gh` output):
     `gh pr create -R haliderdur/spartan-e2e-automation-ts --base main --head <branch> --title "<title>" --body "<body>"`
   - Include in the PR body: Summary of scenarios (`@api`, `@ui`, `@e2e`), files changed, `npm run typecheck` status, and exact Playwright pass counts observed after the final edit.
5. Return the branch name, commit SHA, and PR URL.
