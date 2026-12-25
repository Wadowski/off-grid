// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator } from "@playwright/test";

const MAX_TABS = 60;

export const tabTo = async (target: Locator): Promise<void> => {
  await expect(target).toBeVisible();
  for (let pressed = 0; pressed < MAX_TABS; pressed++) {
    if (await target.evaluate((element) => element === element.ownerDocument.activeElement)) {
      return;
    }
    await target.page().keyboard.press("Tab");
  }
  throw new Error("The keyboard never reached the control.");
};
