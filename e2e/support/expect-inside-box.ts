// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator } from "@playwright/test";

export const expectInsideBox = async (inner: Locator, outer: Locator): Promise<void> => {
  const innerBox = await inner.boundingBox();
  const outerBox = await outer.boundingBox();
  if (innerBox === null || outerBox === null) {
    throw new Error("expectInsideBox: an element has no layout box");
  }
  expect(innerBox.y).toBeGreaterThanOrEqual(outerBox.y);
  expect(innerBox.y + innerBox.height).toBeLessThanOrEqual(outerBox.y + outerBox.height);
};
