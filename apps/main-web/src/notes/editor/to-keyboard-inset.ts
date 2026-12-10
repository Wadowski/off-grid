// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ViewportMetrics } from "../types.js";

export const toKeyboardInset = (
  layoutHeight: number,
  viewport: ViewportMetrics | undefined,
): number => {
  if (viewport === undefined) {
    return 0;
  }
  return Math.max(0, layoutHeight - (viewport.height + viewport.offsetTop));
};
