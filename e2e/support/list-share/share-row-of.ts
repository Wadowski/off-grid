// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";
import { shareDialogOf } from "./share-dialog-of.js";

export const shareRowOf = (page: Page, userId: string): Locator =>
  shareDialogOf(page).locator(`[data-testid="share-row"][data-user-id="${userId}"]`);
