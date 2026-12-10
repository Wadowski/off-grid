// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

// The calendar day of a moment in the person's own time zone, as YYYY-MM-DD. A to-do's end date
// is a day, so "today" is compared as a day, never as a moment.
export const toLocalCalendarDay = (now: Date): string => {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};
