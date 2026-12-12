// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Calendar } from "../../calendars/types.js";
import { PERSONAL_OWNER, SHARED_OWNER } from "../constants.js";
import type { NoteOwner } from "../types.js";

export const toSetTimeCalendarId = (calendars: readonly Calendar[], owner: NoteOwner): string => {
  const scopeFamilyId = owner === PERSONAL_OWNER || owner === SHARED_OWNER ? null : owner;
  const sameScope = (calendar: Calendar) => calendar.familyId === scopeFamilyId;
  const chosen =
    calendars.find((calendar) => sameScope(calendar) && calendar.isDefault) ??
    calendars.find(sameScope) ??
    calendars[0];
  return chosen?.id ?? "";
};
