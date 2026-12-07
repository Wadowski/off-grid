#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";

const LOCK_NAME = "offgrid-heavy.lock";
const WAIT_SECONDS = 900;
const WAIT_TIMED_OUT = 75;
const USAGE_ERROR = 2;

const lockFile = () => {
  if (process.env.OFFGRID_HEAVY_LOCK_FILE) return process.env.OFFGRID_HEAVY_LOCK_FILE;
  const commonDir = execFileSync(
    "git",
    ["rev-parse", "--path-format=absolute", "--git-common-dir"],
    { encoding: "utf8" },
  ).trim();
  return join(commonDir, LOCK_NAME);
};

const runUnderLock = (command) => {
  const result = spawnSync(
    "flock",
    ["-w", String(WAIT_SECONDS), "-E", String(WAIT_TIMED_OUT), lockFile(), ...command],
    { stdio: "inherit" },
  );
  if (result.error) {
    process.stderr.write(`heavy-lock: cannot run flock: ${result.error.message}\n`);
    return 1;
  }
  if (result.status === WAIT_TIMED_OUT) {
    process.stderr.write(
      `heavy-lock: waited ${WAIT_SECONDS} s for another heavy run; not started\n`,
    );
  }
  return result.status ?? 1;
};

const command = process.argv.slice(2);
if (command.length === 0) {
  process.stderr.write("usage: heavy-lock.mjs <command> [args...]\n");
  process.exitCode = USAGE_ERROR;
} else {
  process.exitCode = runUnderLock(command);
}
