// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { daysBetween } from "./week-days.js";

export type ColumnSpan = { readonly startColumn: number; readonly endColumn: number };

export const columnSpanInWeek = (
  startDate: string,
  endDate: string,
  weekDates: readonly string[],
): ColumnSpan | null => {
  const first = weekDates[0];
  const last = weekDates[weekDates.length - 1];
  if (first === undefined || last === undefined || endDate < first || startDate > last) {
    return null;
  }
  const from = startDate < first ? first : startDate;
  const to = endDate > last ? last : endDate;
  return { startColumn: daysBetween(first, from), endColumn: daysBetween(first, to) };
};
