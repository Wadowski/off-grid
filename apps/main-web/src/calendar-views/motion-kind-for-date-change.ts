// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RouteMotionKind } from "../route-transitions/types.js";

export const motionKindForDateChange = (
  currentDate: string,
  nextDate: string,
): RouteMotionKind | undefined => {
  if (nextDate > currentDate) {
    return "date-next";
  }
  if (nextDate < currentDate) {
    return "date-previous";
  }
  return undefined;
};
