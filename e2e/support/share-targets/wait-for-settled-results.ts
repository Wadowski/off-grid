// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator } from "@playwright/test";
import { SHARE_RESULT_TIMEOUT_MS } from "./constants.js";
import { loadMoreOf } from "./load-more-of.js";

export const waitForSettledResults = async (dialog: Locator): Promise<void> => {
  await expect(dialog.getByTestId("share-results-skeleton")).toHaveCount(0, {
    timeout: SHARE_RESULT_TIMEOUT_MS,
  });
  await expect(async () => {
    const loadMore = loadMoreOf(dialog);
    if ((await loadMore.count()) > 0 && (await loadMore.isDisabled())) {
      throw new Error("A page of share targets is still loading.");
    }
  }).toPass({ timeout: SHARE_RESULT_TIMEOUT_MS });
};
