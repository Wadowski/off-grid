// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page, Route } from "@playwright/test";
import { registryOf } from "./held-get-registry.js";

type SlowResponseOptions = {
  key: string;
  pattern: string | RegExp;
  method?: string;
  failFirst?: boolean;
  fromPath?: string;
};

const isFromPath = (route: Route, path: string | undefined): boolean =>
  path === undefined || new URL(route.request().frame().url()).pathname.startsWith(path);

export const slowResponse = async (
  page: Page,
  { key, pattern, method = "GET", failFirst = false, fromPath }: SlowResponseOptions,
): Promise<void> => {
  const released = new Promise<void>((resolve) => {
    registryOf(page).set(key, resolve);
  });
  let failed = false;
  await page.route(pattern, async (route) => {
    if (route.request().method() !== method || !isFromPath(route, fromPath)) {
      await route.continue();
      return;
    }
    if (failFirst && !failed) {
      failed = true;
      await route.abort();
      return;
    }
    await released;
    await route.continue();
  });
};
