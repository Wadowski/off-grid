// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";

export const markPageAsNotReloaded = (page: Page): Promise<void> =>
  page.evaluate(() => {
    Object.assign(window, { openedWithoutReload: true });
  });
