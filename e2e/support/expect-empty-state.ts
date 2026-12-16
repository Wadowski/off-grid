// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator } from "@playwright/test";

export const expectEmptyState = async (empty: Locator, title: string, helper: string) => {
  await expect(empty).toHaveAttribute("role", "status");
  await expect(empty).toContainText(title);
  await expect(empty).toContainText(helper);
};
