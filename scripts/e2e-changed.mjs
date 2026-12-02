#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { changedFiles, repoRoot, resolveBase } from "./changed-lines.mjs";
import { CONSUMERS } from "./e2e-affected.mjs";
import { buildManifest } from "./ui-screens.mjs";

const PNPM_E2E = ["--filter", "@offgrid/e2e", "exec"];

const FEATURE_PATH = /^e2e\/features\/.+\.feature$/;
const STEP_PATH = /^e2e\/steps\/(.+)\.steps\.ts$/;
const BACKEND_PATH = /^modules\/([a-z-]+)\//;
const UI_PAGE_PATH = /^apps\/main-web\/src\/pages\/([a-z-]+)-page\//;
const UI_MODULE_PATH = /^apps\/main-web\/src\/([a-z-]+)\//;
const FORM_PATH = /^apps\/main-web\/src\/forms\/([a-z-]+)\//;
const TEXT_PATH = /^apps\/main-web\/src\/i18n\//;
const NO_SCENARIO_PATH = /^(docs\/|\.claude\/|[^/]+\.md$)/;
const TOOLING_PATH = /^scripts\//;
const MODULE_TAG = /@module:([a-z-]+)/g;
const FEATURE_TITLE = /^Feature:\s*(.+)$/m;

// Shared UI code is traced to the pages that use it. These files affect every screen
// through means an import trace cannot see, so they always run the full suite.
const SHARED_PATH = /^packages\/ui\//;
const SHARED_TEST = /\.test\.tsx?$/;
// Test helpers under packages/ui/test are only imported by UI unit tests.
const SHARED_TEST_SUPPORT = /^packages\/ui\/test\//;
const SHARED_ALWAYS_FULL =
  /^packages\/ui\/src\/(index|color-themes|dark-colors|light-colors|css-var|declarations)\.tsx?$/;
const IMPORT_CLAUSE = /\b(import|export)\s+((?:type\s+)?[^;]*?)\s+from\s+["']([^"']+)["']/g;

// The names a clause brings in: "all" for a namespace, default or star clause.
const namePairs = (body) => {
  const braces = /^\{([\s\S]*)\}$/.exec(body.trim().replace(/^type\s+/, ""));
  if (!braces) return "all";
  return braces[1]
    .split(",")
    .map((part) => part.trim().replace(/^type\s+/, ""))
    .filter(Boolean)
    .map((part) => {
      const [original, alias] = part.split(/\s+as\s+/);
      return { original, alias: alias ?? original };
    });
};

// Names a module exports, or null when they cannot be listed (default or star exports).
export const exportedNames = (content) => {
  if (/export\s+default\b/.test(content) || /export\s*\*/.test(content)) return null;
  const names = new Set();
  for (const m of content.matchAll(
    /export\s+(?:declare\s+)?(?:async\s+)?(?:const|let|var|function|class|type|interface|enum)\s+(\w+)/g,
  )) {
    names.add(m[1]);
  }
  for (const m of content.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
    const pairs = namePairs(`{${m[1]}}`);
    if (pairs === "all") return null;
    pairs.forEach((pair) => names.add(pair.alias));
  }
  return [...names];
};

const stemOf = (specifier) => basename(specifier).replace(/\.(js|ts|tsx)$/, "");

// The web files that use a shared UI file, found by following imports and re-exports.
// Returns null when the use cannot be traced, so the caller falls back to the full suite.
// `read` returns a file's text; `candidates(base)` lists the files that mention the
// shared package or the module's name.
export const sharedUsersOf = (file, { read, candidates }) => {
  const initial = exportedNames(read(file));
  if (!initial || initial.length === 0) return null;
  const users = new Set();
  const seen = new Set();
  let referenced = false;
  let unsafe = false;

  const visit = (module, names) => {
    const key = `${module}|${names.join(",")}`;
    if (seen.has(key) || unsafe) return;
    seen.add(key);
    const wanted = new Set(names);
    const base = stemOf(module);
    for (const candidate of candidates(base)) {
      if (candidate === module || SHARED_TEST.test(candidate)) continue;
      const web = candidate.startsWith("apps/main-web/");
      for (const [, kind, body, specifier] of read(candidate).matchAll(IMPORT_CLAUSE)) {
        const isModule = web
          ? specifier === "@offgrid/ui"
          : candidate.startsWith("packages/ui/") &&
            specifier.startsWith(".") &&
            stemOf(specifier) === base;
        if (!isModule) continue;
        const pairs = namePairs(body);
        const matching = pairs === "all" ? null : pairs.filter((p) => wanted.has(p.original));
        if (matching && matching.length === 0) continue;
        referenced = true;
        if (web) {
          users.add(candidate);
          continue;
        }
        if (kind === "export") {
          const next = matching ? matching.map((p) => p.alias) : names;
          if (next.length) visit(candidate, next);
        } else {
          const inner = exportedNames(read(candidate));
          if (!inner) {
            unsafe = true;
            return;
          }
          if (inner.length) visit(candidate, inner);
        }
      }
    }
  };

  visit(file, initial);
  if (unsafe || !referenced) return null;
  return [...users].sort();
};

const escapePattern = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const withConsumers = (name) => [name, ...(CONSUMERS[name] ?? [])];

export const planChanged = (files, ctx) => {
  const direct = new Set();
  const uiModules = new Set();
  const backendModules = new Set();
  const reasons = [];
  let fullReason = null;

  const addBackend = (name) => withConsumers(name).forEach((m) => backendModules.add(m));
  // A web folder belongs to the module it is named after: calendar-events, calendars and
  // calendar-views belong to calendar, families to family. Other folders map to nothing.
  const moduleForFolder = (folder) =>
    [...ctx.knownModules].find(
      (m) =>
        folder === m ||
        folder === `${m}s` ||
        folder === `${m.replace(/y$/, "ie")}s` ||
        folder.startsWith(`${m}-`),
    ) ?? null;
  const uiModuleOf = (file) => {
    const page = UI_PAGE_PATH.exec(file);
    if (page) return page[1];
    const folder = UI_MODULE_PATH.exec(file);
    return folder ? moduleForFolder(folder[1]) : null;
  };

  for (const file of files) {
    if (NO_SCENARIO_PATH.test(file)) continue;

    if (FEATURE_PATH.test(file)) {
      direct.add(file);
      continue;
    }

    const step = STEP_PATH.exec(file);
    if (step) {
      const features = ctx.featuresForStep(step[1]);
      if (features.length > 0) {
        features.forEach((feature) => direct.add(feature));
      } else if (ctx.knownModules.has(step[1])) {
        addBackend(step[1]);
      } else {
        fullReason = `${file} is a steps file with no matching feature`;
      }
      continue;
    }

    const backend = BACKEND_PATH.exec(file);
    if (backend) {
      addBackend(backend[1]);
      continue;
    }

    const ui = uiModuleOf(file);
    if (ui) {
      uiModules.add(ui);
      continue;
    }

    const form = FORM_PATH.exec(file);
    if (form) {
      const mapped = ctx.importersOf(form[1]).map(uiModuleOf);
      if (mapped.length === 0 || mapped.includes(null)) {
        fullReason = `${file} is used outside a known module`;
      } else {
        mapped.forEach((m) => uiModules.add(m));
        reasons.push(`${file} is used by ${[...new Set(mapped)].join(", ")}`);
      }
      continue;
    }

    if (file === "package.json" && ctx.onlyScriptsChanged?.(file)) {
      reasons.push("package.json changes scripts only; no scenario depends on them");
      continue;
    }

    if (TOOLING_PATH.test(file)) {
      reasons.push(`${file} is repo tooling; covered by pnpm test:scripts`);
      continue;
    }

    if (TEXT_PATH.test(file)) {
      reasons.push(`${file} changes text only; scenarios follow the components that render it`);
      continue;
    }

    if (SHARED_PATH.test(file)) {
      if (SHARED_TEST.test(file) || SHARED_TEST_SUPPORT.test(file)) {
        reasons.push(`${file} is a UI unit test; no scenario depends on it`);
        continue;
      }
      const users =
        SHARED_ALWAYS_FULL.test(file) || !ctx.sharedUsersOf ? null : ctx.sharedUsersOf(file);
      if (users === null) {
        fullReason = `${file} is shared UI code with no traceable use`;
        continue;
      }
      const modules = [];
      for (const user of users) {
        const ui = uiModuleOf(user);
        if (!ui) {
          fullReason = `${user} uses ${file} outside a known module`;
          break;
        }
        modules.push(ui);
        uiModules.add(ui);
      }
      if (users.length === 0) reasons.push(`${file} is used by no page`);
      else reasons.push(`${file} is used by ${[...new Set(modules)].join(", ")}`);
      continue;
    }

    fullReason = `${file} is shared code or an unknown path`;
  }

  if (fullReason) {
    return {
      mode: "full",
      directFeatures: [],
      uiModules: [],
      backendModules: [],
      reasons: [fullReason],
    };
  }
  const mode = direct.size + uiModules.size + backendModules.size === 0 ? "none" : "scoped";
  return {
    mode,
    directFeatures: [...direct].sort(),
    uiModules: [...uiModules].sort(),
    backendModules: [...backendModules].sort(),
    reasons,
  };
};

export const grepFor = (plan, featureTitle) => {
  if (plan.mode !== "scoped") return null;
  const parts = plan.directFeatures.map((feature) => escapePattern(featureTitle(feature)));
  if (plan.uiModules.length > 0) {
    parts.push(`(?=.*@module:(${plan.uiModules.join("|")})\\b)(?=.*@ui\\b)`);
  }
  if (plan.backendModules.length > 0) {
    parts.push(`@module:(${plan.backendModules.join("|")})\\b`);
  }
  return parts.join("|");
};

const walkFeatures = (root, dir) =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return walkFeatures(root, path);
    return entry.name.endsWith(".feature") ? [path] : [];
  });

const realContext = (root, base) => {
  const features = walkFeatures(root, "e2e/features");
  const contentOf = (path) => readFileSync(join(root, path), "utf8");
  const onlyScriptsChanged = (path) => {
    try {
      const before = JSON.parse(
        execFileSync("git", ["show", `${base}:${path}`], { cwd: root, encoding: "utf8" }),
      );
      const after = JSON.parse(contentOf(path));
      const withoutScripts = (manifest) => {
        const copy = { ...manifest };
        delete copy.scripts;
        return JSON.stringify(copy);
      };
      return withoutScripts(before) === withoutScripts(after);
    } catch {
      return false;
    }
  };
  const modulesOf = (path) => [...contentOf(path).matchAll(MODULE_TAG)].map((m) => m[1]);
  const knownModules = new Set(
    readdirSync(join(root, "modules"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name),
  );
  features.forEach((path) => modulesOf(path).forEach((m) => knownModules.add(m)));
  const readOrEmpty = (path) => {
    try {
      return contentOf(path);
    } catch {
      return "";
    }
  };
  const candidates = (base) => {
    try {
      return execFileSync(
        "git",
        [
          "grep",
          "-F",
          "-l",
          "-e",
          "@offgrid/ui",
          "-e",
          base,
          "--",
          "apps/main-web/src",
          "packages/ui/src",
        ],
        { cwd: root, encoding: "utf8" },
      )
        .split("\n")
        .filter(Boolean);
    } catch {
      return [];
    }
  };
  return {
    knownModules,
    onlyScriptsChanged,
    sharedUsersOf: (file) => sharedUsersOf(file, { read: readOrEmpty, candidates }),
    featureTitle: (path) => contentOf(path).match(FEATURE_TITLE)?.[1].trim() ?? path,
    featuresForStep: (name) => features.filter((path) => path.endsWith(`/${name}.feature`)),
    importersOf: (name) => {
      try {
        const out = execFileSync(
          "git",
          ["grep", "-l", "-E", `forms/${name}["'/]`, "--", "apps/main-web/src"],
          { cwd: root, encoding: "utf8" },
        );
        return out
          .split("\n")
          .filter(Boolean)
          .filter((path) => !/\.test\.tsx?$/.test(path))
          .filter((path) => !path.startsWith(`apps/main-web/src/forms/${name}/`));
      } catch {
        return [];
      }
    },
  };
};

const describePlan = (plan, grep) => {
  const lines = [`e2e-changed: ${plan.mode}`];
  if (plan.directFeatures.length) {
    lines.push(`  changed feature files (whole file): ${plan.directFeatures.join(", ")}`);
  }
  if (plan.uiModules.length) {
    lines.push(`  @ui scenarios of modules: ${plan.uiModules.join(", ")}`);
  }
  if (plan.backendModules.length) {
    lines.push(`  all scenarios of modules: ${plan.backendModules.join(", ")}`);
  }
  for (const reason of plan.reasons) lines.push(`  note: ${reason}`);
  if (plan.mode === "full")
    lines.push("  full run: no narrower selection is safe for these changes");
  if (grep) lines.push(`  grep: ${grep}`);
  return lines.join("\n");
};

const runPlaywright = (root, grep, env) => {
  const bdd = spawnSync("pnpm", [...PNPM_E2E, "bddgen"], { cwd: root, stdio: "inherit" });
  if (bdd.status !== 0) return bdd.status ?? 1;
  const selection = grep ? ["--grep", grep] : [];
  return (
    spawnSync(
      "pnpm",
      [...PNPM_E2E, "playwright", "test", "--grep-invert", "@wip", "--trace", "off", ...selection],
      { cwd: root, stdio: "inherit", env: { ...process.env, ...env } },
    ).status ?? 1
  );
};

const main = async () => {
  const root = repoRoot();
  const screens = process.argv.includes("--screens");
  const base = resolveBase(root);
  const ctx = realContext(root, base);
  const plan = planChanged(changedFiles(root, base), ctx);
  const grep = grepFor(plan, ctx.featureTitle);
  console.log(describePlan(plan, grep));
  if (process.argv.includes("--dry-run")) return 0;
  if (plan.mode === "none") {
    console.log("e2e-changed: no scenario is affected by these changes; nothing to run");
    return 0;
  }
  const screenGrep = screens && grep === null ? "@ui" : grep;
  const startedAt = Date.now() - 1000;
  const status = runPlaywright(root, screenGrep, screens ? { E2E_SCREENSHOTS: "1" } : {});
  if (status !== 0 || !screens) return status;
  await buildManifest(root, { grep: screenGrep, startedAt });
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = await main();
}
