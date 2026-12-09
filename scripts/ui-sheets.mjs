#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { makeContactSheet } from "./ui-contact-sheet.mjs";
import { groupScreens } from "./ui-screens.mjs";

const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCREENS_DIR = join(REPO_ROOT, "e2e/artifacts/screens");
const MANIFEST_FILE = join(SCREENS_DIR, "manifest.json");

const listScreenFiles = () =>
  readdirSync(SCREENS_DIR)
    .filter((feature) => statSync(join(SCREENS_DIR, feature)).isDirectory())
    .flatMap((feature) =>
      readdirSync(join(SCREENS_DIR, feature))
        .filter((file) => file.endsWith(".png"))
        .map((file) => ({ feature, file })),
    );

const main = async () => {
  const screens = groupScreens(listScreenFiles());
  for (const screen of screens) {
    screen.sheet = await makeContactSheet(
      REPO_ROOT,
      join(SCREENS_DIR, screen.feature),
      screen.screen,
    );
  }
  writeFileSync(MANIFEST_FILE, JSON.stringify({ screens }, null, 2));
  console.log(`ui-sheets: ${screens.length} screens`);
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = await main();
}
