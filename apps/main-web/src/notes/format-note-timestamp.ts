// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const formatNoteTimestamp = (
  timestamp: Date,
  now: Date,
  language: string | undefined,
  yesterdayLabel: string,
): string => {
  const dayDifference = Math.round(
    (startOfDay(now).getTime() - startOfDay(timestamp).getTime()) / DAY_MILLISECONDS,
  );
  if (dayDifference === 0) {
    return new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit" }).format(
      timestamp,
    );
  }
  if (dayDifference === 1) {
    return yesterdayLabel;
  }
  const options: Intl.DateTimeFormatOptions =
    timestamp.getFullYear() === now.getFullYear()
      ? { month: "short", day: "numeric" }
      : { month: "short", day: "numeric", year: "numeric" };
  return new Intl.DateTimeFormat(language, options).format(timestamp);
};

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());
