// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Locator, Page } from "@playwright/test";

export const shareDialogOf = (page: Page): Locator => page.getByTestId("list-share-dialog");
