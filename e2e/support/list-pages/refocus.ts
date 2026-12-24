// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";

export const refocus = async (page: Page): Promise<void> => {
  await page.evaluate("window.dispatchEvent(new Event('focus'))");
};
