#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { spawnSync } from "node:child_process";

const [task, ...passThroughArgs] = process.argv.slice(2);
const concurrency = process.env.TURBO_CONCURRENCY;
const concurrencyArgs = concurrency ? [`--concurrency=${concurrency}`] : [];

const result = spawnSync("turbo", ["run", task, ...concurrencyArgs, ...passThroughArgs], {
  stdio: "inherit",
});
process.exit(result.status ?? 1);
