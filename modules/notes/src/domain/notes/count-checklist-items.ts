// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ChecklistCounts } from "../../types.js";
import { findChecklistItems } from "./find-checklist-items.js";

export const countChecklistItems = (content: string): ChecklistCounts => {
  const items = findChecklistItems(content);
  return { open: items.filter((item) => !item.checked).length, total: items.length };
};
