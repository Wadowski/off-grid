// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";

export const cardTitled = (page: Page, title: string): Locator =>
  page.getByTestId("list-card").filter({
    has: page.getByTestId("list-card-title").filter({ hasText: new RegExp(`^${title}$`) }),
  });
