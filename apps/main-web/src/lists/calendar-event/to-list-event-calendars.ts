// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Calendar } from "../../calendars/types.js";

export const toListEventCalendars = (
  calendars: readonly Calendar[],
  listFamilyId: string | null,
): Calendar[] =>
  calendars.filter(
    (calendar) =>
      calendar.managedByModule === null &&
      (listFamilyId === null || calendar.familyId === null || calendar.familyId === listFamilyId),
  );
