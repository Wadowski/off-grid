// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const SCRIPT = fileURLToPath(new URL("./heavy-lock.mjs", import.meta.url));

const runWrapper = (args, lockFile) =>
  spawnSync(process.execPath, [SCRIPT, ...args], {
    encoding: "utf8",
    env: { ...process.env, OFFGRID_HEAVY_LOCK_FILE: lockFile },
  });

test("passes the wrapped command's exit status through", () => {
  const dir = mkdtempSync(join(tmpdir(), "heavy-lock-"));
  try {
    const result = runWrapper([process.execPath, "-e", "process.exit(3)"], join(dir, "lock"));
    assert.equal(result.status, 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("runs the command and returns 0 on success", () => {
  const dir = mkdtempSync(join(tmpdir(), "heavy-lock-"));
  try {
    const result = runWrapper([process.execPath, "-e", "console.log('ran')"], join(dir, "lock"));
    assert.equal(result.status, 0);
    assert.match(result.stdout, /ran/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("exits with a usage error when no command is given", () => {
  const result = runWrapper([], join(tmpdir(), "unused.lock"));
  assert.equal(result.status, 2);
  assert.match(result.stderr, /usage/);
});
