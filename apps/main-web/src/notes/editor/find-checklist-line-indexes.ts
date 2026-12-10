// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CHECKLIST_ITEM_PATTERN } from "../constants.js";
import { isFenceLine } from "./is-fence-line.js";
import { removeInlineCode } from "./remove-inline-code.js";

export const findChecklistLineIndexes = (content: string): number[] => {
  let insideFence = false;
  return content.split("\n").flatMap((line, lineIndex) => {
    if (isFenceLine(line)) {
      insideFence = !insideFence;
      return [];
    }
    const isChecklistItem =
      CHECKLIST_ITEM_PATTERN.test(line) && CHECKLIST_ITEM_PATTERN.test(removeInlineCode(line));
    return insideFence === false && isChecklistItem ? [lineIndex] : [];
  });
};
