// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Calendar } from "./types.js";

export const toWritableCalendars = (calendars: readonly Calendar[]): Calendar[] =>
  calendars.filter((calendar) => calendar.managedByModule === null);
