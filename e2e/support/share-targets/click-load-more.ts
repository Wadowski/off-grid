// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator } from "@playwright/test";
import { loadMoreOf } from "./load-more-of.js";
import { waitForSettledResults } from "./wait-for-settled-results.js";

export const clickLoadMore = async (dialog: Locator): Promise<void> => {
  const loaded = dialog.page().waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      response.request().method() === "GET" &&
      url.pathname.endsWith("/share-targets") &&
      url.searchParams.has("cursor")
    );
  });
  await loadMoreOf(dialog).click();
  expect((await loaded).ok()).toBe(true);
  await waitForSettledResults(dialog);
};
