// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SLEEP_WINDOW_ENDS_AT, SLEEP_WINDOW_STARTS_AT } from "../../constants.js";
import { localTimeOf } from "./local-time-of.js";

export const isInSleepWindow = (instant: Date, timeZone: string): boolean => {
  const time = localTimeOf(instant, timeZone);
  return time >= SLEEP_WINDOW_STARTS_AT || time < SLEEP_WINDOW_ENDS_AT;
};
