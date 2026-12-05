// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOCUSABLE_SELECTOR } from "./constants.js";
import { findLiveSibling } from "./find-live-sibling.js";

export const findFocusTargetPastItem = (item: HTMLElement): HTMLElement | null => {
  const neighbour =
    findLiveSibling(item, "nextElementSibling") ?? findLiveSibling(item, "previousElementSibling");
  return neighbour?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? null;
};
