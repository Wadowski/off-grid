// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const DAY_MS = 24 * 60 * 60 * 1000;

export const toPlanDate = (date: Date): string => date.toISOString().slice(0, 10);

export const addPlanDays = (date: string, days: number): string =>
  toPlanDate(new Date(new Date(`${date}T00:00:00Z`).getTime() + days * DAY_MS));

export const weekDates = (anchor: string): readonly string[] => {
  const weekday = (new Date(`${anchor}T00:00:00Z`).getUTCDay() + 6) % 7;
  const monday = addPlanDays(anchor, -weekday);
  return Array.from({ length: 7 }, (_, index) => addPlanDays(monday, index));
};
