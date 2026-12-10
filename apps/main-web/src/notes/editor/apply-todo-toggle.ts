// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CHECKLIST_MARKER_PATTERN } from "../constants.js";
import { findChecklistLineIndexes } from "./find-checklist-line-indexes.js";

export const applyTodoToggle = (content: string, todoIndex: number, checked: boolean): string => {
  const targetLine = findChecklistLineIndexes(content)[todoIndex];
  if (targetLine === undefined) {
    return content;
  }
  return content
    .split("\n")
    .map((line, lineIndex) =>
      lineIndex === targetLine
        ? line.replace(CHECKLIST_MARKER_PATTERN, `$1${checked ? "x" : " "}`)
        : line,
    )
    .join("\n");
};
