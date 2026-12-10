// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findChecklistLineIndexes } from "./find-checklist-line-indexes.js";

export const toTodoIndex = (content: string, sourceLine: number): number | null => {
  const todoIndex = findChecklistLineIndexes(content).indexOf(sourceLine - 1);
  return todoIndex === -1 ? null : todoIndex;
};
