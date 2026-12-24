// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { shareDialogOf } from "./share-dialog-of.js";

export const openShareDialog = async (page: Page): Promise<void> => {
  if (!(await shareDialogOf(page).isVisible())) {
    await page.getByTestId("list-share-button").click();
  }
  await expect(shareDialogOf(page)).toBeVisible();
};
