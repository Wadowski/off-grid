// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ChecklistItem } from "../../types.js";
import { replaceChecklistMarker } from "./replace-checklist-marker.js";

export const toggleChecklistItem = (
  content: string,
  item: ChecklistItem,
  checked: boolean,
): string =>
  content
    .split("\n")
    .map((line, lineIndex) =>
      lineIndex === item.lineIndex ? replaceChecklistMarker(line, checked) : line,
    )
    .join("\n");
