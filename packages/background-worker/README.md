# @offgrid/background-worker

Purpose: the periodic background worker that the modules use for their daily jobs (trash purge and similar).
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: platform team

## What it provides

- `createPeriodicWorker({ name, intervalMs, firstRunDelayMs, run })`: a worker that runs `run` once after `firstRunDelayMs`, then every `intervalMs`. A run that is still going is not started again. `stop()` clears both timers and waits for a run in progress. `run` must catch its own errors, because a rejection is not caught by the worker.
- `DAY_MS`: one day in milliseconds.
- Types `BackgroundWorker` (`name`, `start`, `stop`) and `PeriodicWorkerOptions`.

## Guarantees

- `start()` twice starts one timer pair.
- No timer fires after `stop()`.
- No network calls and no dependencies beyond Node built-ins.
