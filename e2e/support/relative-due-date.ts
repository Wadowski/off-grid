// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const RELATIVE_DAYS = /\{in (\d+) days\}/;

const dateInDays = (days: number): Date => {
  const today = new Date();
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + days));
};

export const resolveIsoDueDate = (text: string): string => {
  const days = RELATIVE_DAYS.exec(text)?.[1];
  return days === undefined ? text : dateInDays(Number(days)).toISOString().slice(0, 10);
};

export const resolveDueLabel = (text: string): string => {
  const days = RELATIVE_DAYS.exec(text)?.[1];
  if (days === undefined) {
    return text;
  }
  const shortDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(dateInDays(Number(days)));
  return text.replace(RELATIVE_DAYS, shortDate);
};
