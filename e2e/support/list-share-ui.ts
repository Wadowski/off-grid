// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";

const MAX_RESULT_PAGES = 30;

export const shareDialogOf = (page: Page): Locator => page.getByTestId("list-share-dialog");

export const shareRowOf = (page: Page, userId: string): Locator =>
  shareDialogOf(page).locator(`[data-testid="share-row"][data-user-id="${userId}"]`);

export const shareTargetOf = (page: Page, userId: string): Locator =>
  shareDialogOf(page).locator(`[data-testid="share-target-option"][data-user-id="${userId}"]`);

export const openShareDialog = async (page: Page): Promise<void> => {
  if (!(await shareDialogOf(page).isVisible())) {
    await page.getByTestId("list-share-button").click();
  }
  await expect(shareDialogOf(page)).toBeVisible();
};

export const revealShareTarget = async (page: Page, userId: string): Promise<Locator> => {
  const option = shareTargetOf(page, userId);
  const results = shareDialogOf(page).getByTestId("share-target-results");
  const loadMore = shareDialogOf(page).getByRole("button", { name: "Load more" });
  for (let loaded = 0; loaded < MAX_RESULT_PAGES; loaded++) {
    await expect(results).toBeVisible();
    await expect(option.or(loadMore).first()).toBeVisible();
    if ((await option.count()) > 0) {
      return option;
    }
    await loadMore.click();
  }
  throw new Error("The list share dialog does not offer this person.");
};

export const shareListWith = async (page: Page, userId: string): Promise<void> => {
  await openShareDialog(page);
  await (await revealShareTarget(page, userId)).click();
  await shareDialogOf(page).getByRole("button", { name: "Share", exact: true }).click();
  await expect(shareRowOf(page, userId)).toBeVisible();
};
