// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator } from "@playwright/test";
import { clickLoadMore } from "./click-load-more.js";
import { MAX_SHARE_RESULT_PAGES, SHARE_RESULT_TIMEOUT_MS } from "./constants.js";
import { loadMoreOf } from "./load-more-of.js";
import { waitForSettledResults } from "./wait-for-settled-results.js";

export const revealShareTarget = async (dialog: Locator, userId: string): Promise<Locator> => {
  const option = dialog.locator(`[data-testid="share-target-option"][data-user-id="${userId}"]`);
  await expect(dialog.getByTestId("share-target-results")).toBeVisible({
    timeout: SHARE_RESULT_TIMEOUT_MS,
  });
  for (let loaded = 0; loaded < MAX_SHARE_RESULT_PAGES; loaded++) {
    await waitForSettledResults(dialog);
    if ((await option.count()) > 0) {
      return option;
    }
    if ((await loadMoreOf(dialog).count()) === 0) {
      break;
    }
    await clickLoadMore(dialog);
  }
  throw new Error("The share dialog does not offer this person.");
};
