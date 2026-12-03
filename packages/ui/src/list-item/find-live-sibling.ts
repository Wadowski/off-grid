// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SiblingDirection } from "./types.js";

export const findLiveSibling = (
  item: HTMLElement,
  direction: SiblingDirection,
): HTMLElement | null => {
  let candidate = item[direction];
  while (candidate instanceof HTMLElement && candidate.dataset.state === "leaving") {
    candidate = candidate[direction];
  }
  return candidate instanceof HTMLElement ? candidate : null;
};
