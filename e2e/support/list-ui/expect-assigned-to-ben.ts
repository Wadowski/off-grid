// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { itemRowOf } from "../list-pages/item-row-of.js";

export const expectAssignedToBen = async (page: Page, text: string): Promise<void> => {
  await expect(itemRowOf(page, text).getByTestId("list-item-assignee")).toHaveAttribute(
    "aria-label",
    /Assigned to Ben/,
  );
};
