// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { moveFocusToMainIfInside } from "../exit-motion/move-focus-to-main-if-inside.js";
import { FOCUSABLE_SELECTOR } from "./constants.js";
import { findLiveSibling } from "./find-live-sibling.js";

export const moveFocusPastItem = (item: HTMLElement): void => {
  if (!item.contains(document.activeElement)) {
    return;
  }
  const neighbour =
    findLiveSibling(item, "nextElementSibling") ?? findLiveSibling(item, "previousElementSibling");
  const target = neighbour?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? null;
  if (target === null) {
    moveFocusToMainIfInside(item);
    return;
  }
  target.focus();
};
