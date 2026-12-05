// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { registryOf } from "./held-get-registry.js";

export const releaseHeld = (page: Page, key: string): void => {
  registryOf(page).get(key)?.();
};

export const releaseEveryHeld = (page: Page): void => {
  for (const release of registryOf(page).values()) {
    release();
  }
};
