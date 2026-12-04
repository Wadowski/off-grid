// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { registryOf } from "./held-get-registry.js";

export const holdGetUntilReleased = async (
  page: Page,
  key: string,
  pattern: string | RegExp,
): Promise<void> => {
  const released = new Promise<void>((resolve) => {
    registryOf(page).set(key, resolve);
  });
  await page.route(pattern, async (route) => {
    if (route.request().method() !== "GET") {
      await route.continue();
      return;
    }
    await released;
    await route.continue();
  });
};
