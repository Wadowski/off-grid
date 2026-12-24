// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { webBaseUrl } from "../stack.js";

export const openNewListDialog = async (
  page: Page,
  path: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${path}`);
  await page.getByTestId("lists-new-list").click();
  await expect(page.getByTestId("new-list-dialog")).toBeVisible();
};
