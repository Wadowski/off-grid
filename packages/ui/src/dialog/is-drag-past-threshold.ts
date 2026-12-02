// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  DRAG_CLOSE_THRESHOLD_RATIO,
  DRAG_FLICK_MIN_RATIO,
  DRAG_FLICK_VELOCITY_PX_PER_MS,
} from "./constants.js";

export const isDragPastThreshold = (
  offsetPx: number,
  sheetHeightPx: number,
  velocityPxPerMs: number,
): boolean => {
  const pastDistance = offsetPx > sheetHeightPx * DRAG_CLOSE_THRESHOLD_RATIO;
  const flick =
    velocityPxPerMs > DRAG_FLICK_VELOCITY_PX_PER_MS &&
    offsetPx > sheetHeightPx * DRAG_FLICK_MIN_RATIO;
  return pastDistance || flick;
};
