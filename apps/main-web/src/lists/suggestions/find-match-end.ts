// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { normalizeListItemText } from "@offgrid/contracts";
import { COMBINING_MARK } from "./constants.js";

export const findMatchEnd = (label: string, start: number, target: string): number | null => {
  for (let end = start + 1; end <= label.length; end += 1) {
    const candidate = normalizeListItemText(label.slice(start, end));
    if (candidate.length > target.length) {
      return null;
    }
    if (candidate === target && !COMBINING_MARK.test(label.charAt(end))) {
      return end;
    }
  }
  return null;
};
