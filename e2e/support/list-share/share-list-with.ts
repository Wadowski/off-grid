// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { revealShareTarget } from "../share-targets/reveal-share-target.js";
import { openShareDialog } from "./open-share-dialog.js";
import { shareDialogOf } from "./share-dialog-of.js";
import { shareRowOf } from "./share-row-of.js";

export const shareListWith = async (
  page: Page,
  userId: string,
  level: "view" | "edit",
): Promise<void> => {
  await openShareDialog(page);
  const dialog = shareDialogOf(page);
  await (await revealShareTarget(dialog, userId)).click();
  await dialog.getByTestId(`segmented-option-${level}`).click();
  await dialog.getByRole("button", { name: "Share", exact: true }).click();
  await expect(shareRowOf(page, userId)).toBeVisible();
};
