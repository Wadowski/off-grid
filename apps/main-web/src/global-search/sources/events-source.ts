// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchSource } from "../types.js";
import type { CalendarEventHit } from "../types.js";
import { openEventResult } from "./open-event-result.js";
import { searchEvents } from "./search-events.js";
import { toEventResultItem } from "./to-event-result-item.js";

export const eventsSource: SearchSource<CalendarEventHit> = {
  id: "events",
  labelTextId: "shell.search.groups.events",
  search: searchEvents,
  toResultItem: toEventResultItem,
  open: openEventResult,
};
