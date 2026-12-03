// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { moveFocusToMainIfInside } from "../exit-motion/move-focus-to-main-if-inside.js";
import { findFocusTargetPastItem } from "./find-focus-target-past-item.js";

export const moveFocusPastItem = (item: HTMLElement): void => {
  if (!item.contains(document.activeElement)) {
    return;
  }
  const target = findFocusTargetPastItem(item);
  if (target === null) {
    moveFocusToMainIfInside(item);
    return;
  }
  target.focus();
};
