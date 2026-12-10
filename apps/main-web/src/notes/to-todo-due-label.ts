// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TodoDueLabel } from "./types.js";

export const toTodoDueLabel = (dueOn: string | null, today: string): TodoDueLabel => {
  if (dueOn === null) {
    return { kind: "none", date: null };
  }
  if (dueOn < today) {
    return { kind: "overdue", date: dueOn };
  }
  if (dueOn === today) {
    return { kind: "today", date: dueOn };
  }
  return { kind: "upcoming", date: dueOn };
};
