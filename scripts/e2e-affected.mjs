#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const CONSUMERS = {
  family: ["calendar"],
  identity: ["family"],
};

const MODULE_PATH = /^modules\/([a-z-]+)\//;
const FEATURE_PATH = /^e2e\/features\/.+\.feature$/;
const MODULE_TAG = /@module:([a-z-]+)/g;

export const SUPPORT_MODULES = {
  "e2e/support/install-host/": ["system"],
};

const withConsumers = (name) => [name, ...(CONSUMERS[name] ?? [])];

const supportModules = (file) =>
  Object.entries(SUPPORT_MODULES).find(([prefix]) => file.startsWith(prefix))?.[1];

export const planFor = (changedFiles, readFeatureModules) => {
  const modules = new Set();
  const reasons = [];
  for (const file of changedFiles) {
    const moduleMatch = MODULE_PATH.exec(file);
    if (moduleMatch) {
      withConsumers(moduleMatch[1]).forEach((name) => modules.add(name));
      continue;
    }
    if (FEATURE_PATH.test(file)) {
      const tagged = readFeatureModules(file);
      if (tagged.length === 0) {
        return { mode: "full", modules: [], reasons: [`${file} has no @module tag`] };
      }
      tagged.forEach((name) => modules.add(name));
      continue;
    }
    const mapped = supportModules(file);
    if (mapped) {
      mapped.forEach((name) => modules.add(name));
    }
  }
  if (modules.size === 0) {
    return { mode: "none", modules: [], reasons };
  }
  return { mode: "tags", modules: [...modules].sort(), reasons };
};

export const MAX_TESTS_PER_RUN = 300;
export const SHARD_SIZE = 150;

export const shardCount = (testCount) =>
  testCount === 0 ? 0 : Math.max(1, Math.ceil(testCount / SHARD_SIZE));

export const matrixFor = (testCount) => {
  const total = shardCount(testCount);
  if (total > 0 && Math.ceil(testCount / total) > MAX_TESTS_PER_RUN) {
    throw new Error(`${testCount} tests do not fit ${total} shards of ${MAX_TESTS_PER_RUN}`);
  }
  return { count: testCount, total, shards: Array.from({ length: total }, (_, i) => i + 1) };
};

export const grepFor = (plan, { withSmoke = false } = {}) => {
  const tags = plan.mode === "tags" ? `@module:(${plan.modules.join("|")})` : null;
  if (!withSmoke || plan.mode === "full") {
    return plan.mode === "full" ? null : tags;
  }
  return tags ? `@smoke|${tags}` : "@smoke";
};

export const countTests = (listJson) => {
  const count = (suite) =>
    (suite.specs ?? []).reduce((sum, spec) => sum + spec.tests.length, 0) +
    (suite.suites ?? []).reduce((sum, child) => sum + count(child), 0);
  return count({ suites: listJson.suites ?? [] });
};

const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url));

const readFeatureModules = (path) => {
  const tags = readFileSync(join(REPO_ROOT, path), "utf8")
    .split("\n")
    .filter((line) => line.trimStart().startsWith("@"));
  return [...tags.join(" ").matchAll(MODULE_TAG)].map((match) => match[1]);
};

const git = (args) => execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);

export const changedFiles = (base) => [
  ...git(["diff", "--name-only", "--diff-filter=d", base]),
  ...git(["ls-files", "--others", "--exclude-standard"]),
];

const PLAYWRIGHT = ["--filter", "@offgrid/e2e", "exec"];

const generateSpecs = () =>
  spawnSync("pnpm", [...PLAYWRIGHT, "bddgen"], { stdio: "inherit" }).status ?? 1;

const selectionArgs = (grep, project) => [
  "--grep-invert",
  "@wip",
  ...(grep ? ["--grep", grep] : []),
  ...(project ? ["--project", project] : []),
];

const listTests = (grep, project) => {
  const list = spawnSync(
    "pnpm",
    [
      ...PLAYWRIGHT,
      "playwright",
      "test",
      "--list",
      "--reporter=json",
      ...selectionArgs(grep, project),
    ],
    { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 },
  );
  if (list.status !== 0) {
    throw new Error(`playwright --list failed: ${list.stderr}`);
  }
  return countTests(JSON.parse(list.stdout.slice(list.stdout.indexOf("{"))));
};

const runPlaywright = (grep, shard, project) => {
  const bdd = generateSpecs();
  if (bdd !== 0) {
    return bdd;
  }
  const run = spawnSync(
    "pnpm",
    [
      ...PLAYWRIGHT,
      "playwright",
      "test",
      ...selectionArgs(grep, project),
      ...(shard ? ["--shard", shard] : []),
      "--trace",
      process.env.CI ? "retain-on-failure" : "off",
    ],
    { stdio: "inherit" },
  );
  return run.status ?? 1;
};

const optionValue = (name) =>
  process.argv.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1);

const writeOutputs = (outputs) => {
  const lines = Object.entries(outputs).map(([key, value]) => `${key}=${JSON.stringify(value)}`);
  lines.forEach((line) => console.log(`  ${line}`));
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
  }
};

const main = () => {
  const base = process.env.BASE_REF ?? "origin/main";
  const run = process.argv.includes("--run");
  const matrix = process.argv.includes("--matrix");
  const withSmoke = process.argv.includes("--with-smoke");
  const full = process.argv.includes("--full");
  const project = optionValue("--project");
  const plan = full
    ? { mode: "full", modules: [], reasons: [] }
    : planFor(changedFiles(base), readFeatureModules);
  const grep = grepFor(plan, { withSmoke });
  const summary =
    plan.mode === "full"
      ? "all scenarios"
      : plan.mode === "tags"
        ? `modules ${plan.modules.join(", ")} (grep ${grep})`
        : "no scenario";
  console.log(`e2e-affected: ${plan.mode}, ${summary}`);
  plan.reasons.forEach((reason) => console.log(`  full run because ${reason}`));
  if (matrix) {
    const bdd = generateSpecs();
    if (bdd !== 0) {
      return bdd;
    }
    const sharded = matrixFor(plan.mode === "none" && !withSmoke ? 0 : listTests(grep, project));
    console.log(`e2e-affected: ${sharded.count} tests in ${sharded.total} concurrent shards`);
    writeOutputs({ count: sharded.count, total: sharded.total, shards: sharded.shards });
    return 0;
  }
  if (!run) {
    return 0;
  }
  if (plan.mode === "none" && !withSmoke) {
    console.log("e2e-affected: no scenario is affected by these changes; nothing to run");
    return 0;
  }
  return runPlaywright(grep, optionValue("--shard"), project);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
