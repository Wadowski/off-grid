// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { parseCssTimeMs } from "./parse-css-time-ms.js";

export const readExitDurationMs = (element: HTMLElement): number => {
  const durations = getComputedStyle(element).transitionDuration.split(",").map(parseCssTimeMs);
  return Math.max(0, ...durations);
};
