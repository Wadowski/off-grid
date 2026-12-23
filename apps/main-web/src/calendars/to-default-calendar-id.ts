// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Calendar } from "./types.js";

export const toDefaultCalendarId = (
  calendars: readonly Calendar[],
  familyId: string | null,
): string => {
  const sameScope = (calendar: Calendar) => calendar.familyId === familyId;
  const chosen =
    calendars.find((calendar) => sameScope(calendar) && calendar.isDefault) ??
    calendars.find(sameScope) ??
    calendars[0];
  return chosen?.id ?? "";
};
