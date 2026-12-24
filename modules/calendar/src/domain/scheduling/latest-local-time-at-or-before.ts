// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { zonedLocalToInstant } from "@offgrid/contracts";
import { addDays, localDate } from "../all-day-bounds.js";
import { localTimeOf } from "./local-time-of.js";

export const latestLocalTimeAtOrBefore = (instant: Date, time: string, timeZone: string): Date => {
  const daysBack = localTimeOf(instant, timeZone) < time ? 1 : 0;
  const date = addDays(localDate(instant, timeZone), -daysBack);
  const found = zonedLocalToInstant(date, time, timeZone);
  if (found === undefined) {
    throw new Error("Could not place the time on the local calendar.");
  }
  return found;
};
