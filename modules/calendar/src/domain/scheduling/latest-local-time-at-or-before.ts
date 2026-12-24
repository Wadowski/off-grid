// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { zonedLocalToInstant, zonedParts } from "@offgrid/contracts";
import { localTimeOf } from "./local-time-of.js";

export const latestLocalTimeAtOrBefore = (instant: Date, time: string, timeZone: string): Date => {
  const { year, month, day } = zonedParts(instant, timeZone);
  const daysBack = localTimeOf(instant, timeZone) < time ? 1 : 0;
  const date = new Date(Date.UTC(year, month - 1, day - daysBack)).toISOString().slice(0, 10);
  const found = zonedLocalToInstant(date, time, timeZone);
  if (found === undefined) {
    throw new Error("Could not place the time on the local calendar.");
  }
  return found;
};
