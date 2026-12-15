// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sameGuestUserIds } from "../guests/same-guest-user-ids.js";
import { sameReminderOffsets } from "../same-reminder-offsets.js";
import type { EventFormValues } from "../types.js";

const TEXT_AND_TIME_FIELDS = [
  "title",
  "calendarId",
  "isAllDay",
  "startDate",
  "startTime",
  "endDate",
  "endTime",
  "location",
  "description",
] as const;

export const hasUnsavedEventChanges = (
  values: EventFormValues,
  initialValues: EventFormValues,
  baselineGuestUserIds: readonly string[],
  pendingLinkCount: number,
): boolean =>
  TEXT_AND_TIME_FIELDS.some((field) => values[field] !== initialValues[field]) ||
  !sameReminderOffsets(values.reminderOffsetsMinutes, initialValues.reminderOffsetsMinutes) ||
  !sameGuestUserIds(values.guestUserIds, baselineGuestUserIds) ||
  pendingLinkCount > 0;
