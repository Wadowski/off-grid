// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";
import { ADD_FIELD_NAME } from "./constants.js";

export const addFieldOf = (page: Page): Locator =>
  page.getByRole("combobox", { name: ADD_FIELD_NAME });
