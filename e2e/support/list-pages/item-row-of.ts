// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";

export const itemRowOf = (page: Page, text: string): Locator =>
  page
    .locator('[data-testid="list-item-row"], [data-testid="mobile-item-row"]')
    .filter({ hasText: text });
