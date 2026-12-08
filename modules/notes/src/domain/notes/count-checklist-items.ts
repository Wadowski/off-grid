// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TodoCounts } from "../../types.js";
import { findChecklistItems } from "./find-checklist-items.js";

export const countChecklistItems = (content: string): TodoCounts => {
  const items = findChecklistItems(content);
  return {
    openTodoCount: items.filter((item) => !item.checked).length,
    totalTodoCount: items.length,
  };
};
