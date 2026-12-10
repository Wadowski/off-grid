// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

// Formats a to-do end date (YYYY-MM-DD, a calendar day) for display. The day is built as a local
// date, never with new Date("YYYY-MM-DD"), which reads as UTC midnight and can show the day before.
export const formatTodoDueDate = (dueOn: string, language: string): string => {
  const [year, month, day] = dueOn.split("-").map(Number);
  return new Intl.DateTimeFormat(language, { day: "numeric", month: "short" }).format(
    new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1),
  );
};
