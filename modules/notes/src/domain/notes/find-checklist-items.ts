// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CHECKLIST_ITEM_PATTERN } from "../../constants.js";
import type { ChecklistItem } from "../../types.js";
import { removeCode } from "@offgrid/mentions";

export const findChecklistItems = (content: string): ChecklistItem[] => {
  const visibleLines = removeCode(content).split("\n");
  return content.split("\n").flatMap((line, lineIndex) => {
    const match = CHECKLIST_ITEM_PATTERN.exec(line);
    const isVisible = CHECKLIST_ITEM_PATTERN.test(visibleLines[lineIndex] ?? "");
    return match !== null && isVisible ? [{ lineIndex, checked: match[1] !== " " }] : [];
  });
};
