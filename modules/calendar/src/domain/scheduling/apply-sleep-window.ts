// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MINUTE_MS, SLEEP_WINDOW_ENDS_AT, SLEEP_WINDOW_STARTS_AT } from "../../constants.js";
import type { EventSlot } from "../../types.js";
import { isInSleepWindow } from "./is-in-sleep-window.js";
import { latestLocalTimeAtOrBefore } from "./latest-local-time-at-or-before.js";
import { slotStartingAt } from "./slot-starting-at.js";

export const applySleepWindow = (
  rawStart: Date,
  durationMinutes: number,
  timeZone: string,
): EventSlot => {
  if (!isInSleepWindow(rawStart, timeZone)) {
    return slotStartingAt(rawStart, durationMinutes);
  }
  const bedtime = latestLocalTimeAtOrBefore(rawStart, SLEEP_WINDOW_STARTS_AT, timeZone);
  const startEndingAtBedtime = new Date(bedtime.getTime() - durationMinutes * MINUTE_MS);
  const startsAt = isInSleepWindow(startEndingAtBedtime, timeZone)
    ? latestLocalTimeAtOrBefore(startEndingAtBedtime, SLEEP_WINDOW_ENDS_AT, timeZone)
    : startEndingAtBedtime;
  return slotStartingAt(startsAt, durationMinutes);
};
