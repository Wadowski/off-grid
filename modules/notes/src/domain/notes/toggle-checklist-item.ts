// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findChecklistItems } from "./find-checklist-items.js";
import { replaceChecklistMarker } from "./replace-checklist-marker.js";

export const toggleChecklistItem = (
  content: string,
  index: number,
  checked: boolean,
): string | null => {
  const item = findChecklistItems(content)[index];
  if (item === undefined) {
    return null;
  }
  return content
    .split("\n")
    .map((line, lineIndex) =>
      lineIndex === item.lineIndex ? replaceChecklistMarker(line, checked) : line,
    )
    .join("\n");
};
