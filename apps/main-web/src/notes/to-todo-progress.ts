// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TodoProgress } from "./types.js";

const toPercent = (done: number, total: number): number =>
  total === 0 ? 0 : Math.round((done / total) * 100);

export const toTodoProgress = (openTodoCount: number, totalTodoCount: number): TodoProgress => {
  const done = Math.max(0, totalTodoCount - openTodoCount);
  return { done, total: totalTodoCount, percent: toPercent(done, totalTodoCount) };
};
