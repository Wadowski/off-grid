// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarEventHit, SearchResultItem } from "../types.js";
import { toEventSubtitle } from "./to-event-subtitle.js";

export const toEventResultItem = (event: CalendarEventHit): SearchResultItem => ({
  sourceId: "events",
  key: `events:${event.id}`,
  title: event.title,
  subtitle: toEventSubtitle(event),
  iconKind: "event",
  target: { kind: "event", eventId: event.id },
});
