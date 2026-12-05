// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toEventDayKey } from "./to-event-day-key.js";
import type { LinkableEvent, LinkableEventDay, LinkableEventRowValues } from "./types.js";

export const toLinkableEventDays = (
  events: readonly LinkableEvent[],
  linkedEventIds: ReadonlySet<string>,
  timeZone: string,
): LinkableEventDay[] => {
  const days = new Map<string, LinkableEventRowValues[]>();
  for (const event of events) {
    const date = toEventDayKey(event, timeZone);
    const rows = days.get(date) ?? [];
    rows.push({ event, linked: linkedEventIds.has(event.id) });
    days.set(date, rows);
  }
  return [...days].map(([date, rows]) => ({ date, rows }));
};
