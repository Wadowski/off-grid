// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator } from "@playwright/test";

export const loadMoreOf = (dialog: Locator): Locator =>
  dialog.getByRole("button", { name: "Load more", exact: true });
