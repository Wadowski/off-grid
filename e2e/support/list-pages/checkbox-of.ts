// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";
import { itemRowOf } from "./item-row-of.js";

export const checkboxOf = (page: Page, text: string): Locator =>
  itemRowOf(page, text).getByRole("checkbox");
