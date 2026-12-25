// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CHECKLIST_ITEM_PATTERN } from "../constants.js";
import type { Fence } from "../../text-editing/types.js";
import { closesFence, openFence } from "../../text-editing/is-fence-line.js";
import { removeInlineCode } from "./remove-inline-code.js";

export const findChecklistLineIndexes = (content: string): number[] => {
  let fence: Fence | null = null;
  return content.split("\n").flatMap((line, lineIndex) => {
    if (fence === null) {
      fence = openFence(line);
      if (fence !== null) {
        return [];
      }
    } else {
      if (closesFence(line, fence)) {
        fence = null;
      }
      return [];
    }
    const isChecklistItem =
      CHECKLIST_ITEM_PATTERN.test(line) && CHECKLIST_ITEM_PATTERN.test(removeInlineCode(line));
    return isChecklistItem ? [lineIndex] : [];
  });
};
