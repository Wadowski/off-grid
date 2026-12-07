// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEvent } from "./types.js";

export const toEventDayKey = (event: LinkableEvent, timeZone: string): string =>
  event.startDate ??
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(event.startsAt));
