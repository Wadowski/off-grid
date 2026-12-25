// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toWritableCalendars } from "../../calendars/to-writable-calendars.js";
import type { Calendar } from "../../calendars/types.js";

export const toListEventCalendars = (
  calendars: readonly Calendar[],
  listFamilyId: string | null,
): Calendar[] =>
  toWritableCalendars(calendars).filter((calendar) => calendar.familyId === listFamilyId);
