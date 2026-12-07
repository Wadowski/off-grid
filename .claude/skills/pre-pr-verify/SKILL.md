---
name: pre-pr-verify
description: Run every verification gate before opening a pull request - pnpm verify, the changed feature scenarios, the no-@wip rule, the review subagents and the PR template. Use before creating or marking a PR ready, or when the user asks to verify the branch before review or merge.
---

# pre-pr-verify

The Definition of Done is in [CLAUDE.md](../../../CLAUDE.md). Run this from the main session, because the reviewers are agents and subagents cannot launch agents. Do not re-run a step that already passed on the same tree.

## Steps

1. **Clean tree.** `git status --short` prints nothing and `git log --oneline origin/main..HEAD` lists only this branch's commits. Commit first if not: the next step fingerprints the tree.

2. **`pnpm verify`.** Takes the machine lock itself (wait up to 900 s; 600000 ms tool timeout). One command runs lint, typecheck, format, tests, boundaries, agent config, telemetry, licence headers, DCO, `@wip` tags, `check:rules`, and `lint:features`, `check:contracts` and `build` when they apply. It prints only failures. If the implement step already passed on this exact tree the result is cached and costs nothing.
   Verify: it prints `verify: pass`. A failure names the check; fix and re-run. Only failed checks run again.

3. **Changed scenarios: CI, not local.** Do not run `pnpm e2e:changed`, `pnpm e2e` or `pnpm e2e:affected` here. CI's `e2e-smoke` and `e2e-full` jobs run them on the PR. Report this gate as `skipped: CI runs it`.
   Verify: the PR's e2e checks appear in `ccd_pr get_status` after push.

4. **No `@wip` on finished work.** `pnpm check:wip-tags` (part of verify) fails on a changed feature with `@wip` that the PR body does not list. List each open `@wip` scenario in the PR body with the reason.

5. **UI screens, when the diff touches `apps/main-web/` or `packages/ui/`.** `pnpm ui:screens` captures once (or reuses the implement step's capture). Upload happens at PR time, per [screenshots.md](../linear-issue/phases/screenshots.md).
   Verify: `e2e/artifacts/screens/manifest.json` lists every changed screen.

6. **Review, once, in parallel.** Get the inputs once:
   - `BASE=origin/main` (run `git fetch origin main` first) and `git diff --stat $BASE...HEAD`
   - `pnpm rules:for --review-only` for the changed files

   Then launch these in one message, passing the base, the changed-file list and (to `quality-reviewer`) the rules output:
   - `design-reviewer` always
   - `quality-reviewer` always
   - `gherkin-reviewer` when the diff has `.feature` files
   - `ui-screenshot-reviewer` when step 5 applies

   They only report.

7. **Fix in one pass.** Collect every Blocking finding and fix them together (the implement subagent with all findings as input, or directly for a trivial one). Fix each Advisory finding or keep a one-line reason for it. Then `pnpm verify` again. Re-review only the reviewers whose area the fixes touched, and only the changed files. Stop after two rounds and report what remains.
   Verify: no Blocking finding is left.

8. **PR body.** Fill [.github/pull_request_template.md](../../../.github/pull_request_template.md): linked issue, summary, decisions, feature files, checklist, open `@wip` scenarios, how it was tested, risks and privacy impact, plus the Advisory findings kept with their reasons.

## Report (`review-summary`)

State each gate's result: `verify`, `e2e:changed` (or none), screens captured, each reviewer's Blocking and Advisory outcome, and rounds used. A gate that was skipped is reported as skipped with the reason. Never report a gate as passing if it did not run.
