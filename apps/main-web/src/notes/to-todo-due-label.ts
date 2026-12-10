// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TodoDueLabel } from "./types.js";

// A to-do's end date is a calendar day in YYYY-MM-DD form, so a plain string comparison orders
// the days. `today` is the person's calendar day (see toLocalCalendarDay).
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
