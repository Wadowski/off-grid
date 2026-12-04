---
name: pre-pr-verify
description: Run every verification gate before opening a pull request - pnpm verify, the changed feature scenarios, the no-@wip rule, the review subagents and the PR template. Use before creating or marking a PR ready, or when the user asks to verify the branch before review or merge.
---

# pre-pr-verify

The Definition of Done is in [CLAUDE.md](../../../CLAUDE.md). Run this from the main session, because the reviewers are agents and subagents cannot launch agents. Do not re-run a step that already passed on the same tree.

## Steps

1. **Clean tree.** `git status --short` prints nothing and `git log --oneline origin/main..HEAD` lists only this branch's commits. Commit first if not: the next step fingerprints the tree.

2. **Start the reviewers first, in the background.** They read only the committed diff, so they do not wait for the checks. Get the inputs once:
   - `BASE=origin/main` (run `git fetch origin main` first) and `git diff --stat $BASE...HEAD`
   - `pnpm rules:for --review-only` for the changed files

   Launch these in one message with `run_in_background`, passing the base, the changed-file list and (to `quality-reviewer`) the rules output:
   - `design-reviewer` always
   - `quality-reviewer` always
   - `gherkin-reviewer` when the diff has `.feature` files

   They only report. Do not edit files while they run; fixes wait for step 6.

3. **Checks, while the reviewers run.** Start `pnpm verify` as a background command in the same message. When it passes, run `pnpm e2e:changed`, then `pnpm ui:screens` when the diff touches `apps/main-web/` or `packages/ui/` (or reuse the implement step's capture; upload happens at PR time, per [screenshots.md](../linear-issue/phases/screenshots.md)). Run these after verify, not beside it, because tests and the e2e stack compete for memory.
   - `pnpm verify` runs lint and format on the changed files, typecheck, tests, boundaries, agent config, telemetry, licence headers, DCO, `@wip` tags, `check:rules`, and `lint:features`, `check:contracts` and `build` when they apply. It prints only failures and `verify: pass`. If the implement step already passed on this exact tree the result is cached and costs nothing.
   - `pnpm e2e:changed` exits 0, or says no feature file changed. Skip it when the implement-report shows it passed on this same HEAD with no commits since (it is not cached, so a rerun is pure cost). The affected set across modules is CI's job (`e2e-smoke`); do not run `pnpm e2e` or `pnpm e2e:affected` here.
   - `pnpm check:wip-tags` (part of verify) fails on a changed feature with `@wip` that the PR body does not list. List each open `@wip` scenario in the PR body with the reason.
   - Screens: `e2e/artifacts/screens/manifest.json` lists every changed screen.

4. **UI reviewer.** When step 3 captured screens, launch `ui-screenshot-reviewer` (background) as soon as the manifest exists, without waiting for verify or the other reviewers.

5. **Collect.** Wait for every background job. A failing check or a reviewer finding does not cancel the others; gather all of them.

6. **Fix in one pass.** Collect every Blocking finding and fix them together (the implement subagent with all findings as input, or directly for a trivial one). Fix each Advisory finding or keep a one-line reason for it. Commit, then `pnpm verify` again (only failed checks re-run). Re-run a reviewer only if it reported a Blocking finding in its area, and only on the files the fixes touched; skip re-review when the fixes were Advisory only or mechanical (format, rename). Stop after two rounds and report what remains.
   Verify: no Blocking finding is left.

7. **PR body.** Fill [.github/pull_request_template.md](../../../.github/pull_request_template.md): linked issue, summary, decisions, feature files, checklist, open `@wip` scenarios, how it was tested, risks and privacy impact, plus the Advisory findings kept with their reasons.

## Report (`review-summary`)

State each gate's result: `verify`, `e2e:changed` (or none), screens captured, each reviewer's Blocking and Advisory outcome, and rounds used. A gate that was skipped is reported as skipped with the reason. Never report a gate as passing if it did not run.
