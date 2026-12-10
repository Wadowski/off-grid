// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_TODO_PREVIEW_LIMIT } from "@offgrid/contracts";
import type { NoteTodoItem } from "../../types.js";
import { findChecklistItems } from "./find-checklist-items.js";
import { toChecklistItemText } from "./to-checklist-item-text.js";

export const findOpenTodoItems = (content: string): NoteTodoItem[] => {
  const lines = content.split("\n");
  return findChecklistItems(content)
    .flatMap((item, index) =>
      item.checked ? [] : [{ index, text: toChecklistItemText(lines[item.lineIndex] ?? "") }],
    )
    .slice(0, NOTE_TODO_PREVIEW_LIMIT);
};
