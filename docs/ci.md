# Continuous integration

`.github/workflows/ci.yml` runs on every pull request, on every push to `main`,
every night and on manual dispatch. The pull request jobs run on each change;
the end-to-end full suite runs on `main` and at night. Each job runs one command from the repository root, and you can run
the same command locally to reproduce a failure. A superseded run for the same
branch is cancelled when a new commit lands.

## Jobs

| Job                           | What it checks                                                                                                                     | Local command                                                                                                                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lint`                        | ESLint across the workspace, Prettier formatting, and the telemetry denylist                                                       | `pnpm lint && pnpm format:check && pnpm check:no-telemetry`                                                                                                                      |
| `typecheck`                   | TypeScript across the workspace                                                                                                    | `pnpm typecheck`                                                                                                                                                                 |
| `test`                        | Vitest in every package, and the repo script tests                                                                                 | `pnpm test`                                                                                                                                                                      |
| `contracts`                   | Released event schemas and the committed `openapi.json`                                                                            | `pnpm check:contracts`                                                                                                                                                           |
| `boundaries`                  | Module boundary rules, see `docs/architecture/boundaries.md`                                                                       | `pnpm check:boundaries`                                                                                                                                                          |
| `license`                     | SPDX headers, REUSE compliance and the DCO sign-off                                                                                | `pnpm license:headers:check && pnpm reuse:lint && pnpm dco:check`                                                                                                                |
| `secrets`                     | gitleaks over the full git history                                                                                                 | `gitleaks git --config .gitleaks.toml --redact --exit-code 1 .` (or the Docker command in `ci.yml`)                                                                              |
| `audit`                       | Known vulnerabilities in dependencies, high severity and up                                                                        | `pnpm audit:deps`                                                                                                                                                                |
| `wip-tags`                    | Changed feature files that still carry `@wip` are named in the PR body                                                             | `pnpm check:wip-tags` (reads `BASE_REF` and `PR_BODY` from the environment)                                                                                                      |
| `e2e-plan`                    | Counts the `@smoke` and affected scenarios and cuts them into shards of about 150 tests                                            | `node scripts/e2e-affected.mjs --matrix --with-smoke`                                                                                                                            |
| `e2e (n/total)`               | One shard: builds the stack, runs its share of the `@smoke` and affected scenarios                                                 | `pnpm --filter @offgrid/e2e e2e:stack:up && node scripts/e2e-affected.mjs --run --with-smoke --shard=n/total`                                                                    |
| `e2e-smoke`                   | Gate for the shards above: passes when every shard passed (or none was needed)                                                     | none, it only reads the results of `e2e-plan` and `e2e`                                                                                                                          |
| `screenshots`                 | Captures the `@ui` scenarios of the feature files the pull request changes, uploads the `ui-screens` artifact (kept 14 days)       | `pnpm --filter @offgrid/e2e exec bddgen && E2E_SCREENSHOTS=1 pnpm --filter @offgrid/e2e exec playwright test <spec files of the changed features> --grep @ui --grep-invert @wip` |
| `linear-upload`               | Posts the contact sheet of each captured screen to the `OG-<n>` issue on Linear, once every other pull-request job passed          | none, it needs `LINEAR_API_KEY` and the `ui-screens` artifact of `screenshots`                                                                                                   |
| `e2e-full-plan`               | Counts the non-`@wip` scenarios of the `chromium` project and cuts them into shards of about 150 tests                             | `node scripts/e2e-affected.mjs --matrix --full --project=chromium`                                                                                                               |
| `e2e-full (chromium n/total)` | One shard of the full `chromium` project, run concurrently with the others: builds the stack, runs its share, reports stack memory | `pnpm --filter @offgrid/e2e e2e:stack:up && node scripts/e2e-affected.mjs --run --full --project=chromium --shard=n/total`                                                       |
| `e2e-full (system-update)`    | The `system-update` project on its own runner                                                                                      | `pnpm --filter @offgrid/e2e exec playwright test --grep-invert @wip --project=system-update`                                                                                     |
| `stack-guard`                 | Stack with no outbound network still answers `/api/health/ready`                                                                   | `pnpm check:stack-egress` (needs Docker)                                                                                                                                         |

`stack-guard` runs on changes to `infra/`, `apps/`, `modules/`, `packages/`,
`pnpm-lock.yaml` or a `Dockerfile`, and always on nightly and manual runs. On other
changes it reports success without starting the stack, so the required check
is never left pending.

`e2e-plan`, `e2e` and `e2e-smoke` run on pull requests. The shards of `e2e` run at
the same time, each on its own runner with its own stack, and no shard holds more
than 300 tests (`MAX_TESTS_PER_RUN` in `scripts/e2e-affected.mjs`; the planner
aims for 150 per shard, `SHARD_SIZE`). End-to-end scenarios are not run on a
developer machine for correctness; CI is where they run. `e2e-full-plan`, `e2e-full` and the system-update job run on
pushes to `main`, nightly and on manual dispatch. On a failure, `e2e` and `e2e-full` add the last
200 lines of the service logs to the job summary and upload the Playwright
traces and the service logs as an artifact kept for 7 days. Videos are not uploaded.

`screenshots` runs on pull requests that change a `.feature` file with `@ui` scenarios, in
parallel with the other checks. It starts the compose stack, captures the `@ui` scenarios of
those feature files only, with `E2E_SCREENSHOTS=1`, and uploads the `ui-screens` artifact
(kept 14 days). Changes to UI code without a feature change capture nothing. Screens are
captured nowhere else.

`linear-upload` runs on pull requests from this repository once every other pull-request job
has passed and `screenshots` captured screens. It finds the `OG-<n>` issue named in the branch
or the PR title, downloads the `ui-screens` artifact and posts one comment to that issue with
the contact sheet of each captured screen. It needs the repository secret `LINEAR_API_KEY`;
without the secret the step fails. It posts nothing when the branch or title names no issue.

Each `e2e-full` job writes a memory table for each container, from `docker stats`, to its
job summary. Set the repository variable `OFFGRID_MEMORY_BUDGET_MB` to fail the
job when the stack's total memory goes over that number, in MiB. The variable is
unset by default, so the job only reports. The owner sets the budget; do not
guess one. The job also records how long the full suite took.

`e2e-full` is a matrix over the Playwright projects. Each project runs in its own job:
`chromium` (the main suite) and `system-update` (the update and install scenarios, which
need a fake release source). Add a project to the `project` list in `ci.yml` to run it.

The job calls `playwright test` directly. `pnpm e2e -- --project=...` does not work:
pnpm passes `--project` on after `--`, so Playwright reads it as a file filter and runs
every project.

`pnpm test` builds `@offgrid/test-db`, then starts one shared `postgres:17-alpine`
container, runs the package tests through Turborepo against it and then runs
`pnpm test:scripts`. Each integration test file gets its own database inside
that container. The container is stopped at the end of the run, and Testcontainers
eventually removes it when the runner is killed with SIGKILL (about 11 seconds
later). A single package run
(`pnpm --filter <package> test`) starts a private container instead. See
`packages/test-db/README.md`.
`pnpm dco:check` checks `origin/main..HEAD`. Pass another range to check it
instead, for example `pnpm dco:check main..HEAD`.

The telemetry denylist check is described in `docs/privacy-guards.md`.

Turborepo caches task output between runs in `node_modules/.cache/turbo`. The
pnpm store is cached by `actions/setup-node`. Remote caching is not enabled.

## Required checks

Mark these checks as required in branch protection for `main`. This is a
repository setting the owner applies by hand in **Settings → Branches**. Use the
job names above exactly as they appear in the check list:

- `lint`
- `typecheck`
- `test`
- `contracts`
- `boundaries`
- `license`
- `secrets`
- `audit`
- `wip-tags`
- `e2e-smoke`
- `stack-guard`

`e2e-full` is not required on pull requests because it does not run on them.

`.github/workflows/secret-scan.yml` also runs gitleaks on every pull request and
push to `main`. `history-scan.yml` runs trufflehog over the full history each
week. Both are separate from this workflow.

## Adding a job

Add the job to `ci.yml`, add its row to the table above, and add its name to
the required checks list. Keep the local command here in step with the job.

## Release workflow

`.github/workflows/release.yml` runs only when a `vX.Y.Z` tag is pushed. It publishes the server and web images to GitHub Container Registry and creates the GitHub Release with the release manifest and the install script's files (`docker-compose.production.yml`, `production.env.example` and `SHA256SUMS`). It is not part of the pull request checks. See [Cutting a release](../CONTRIBUTING.md#cutting-a-release).
