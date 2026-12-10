// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEntityLinks } from "../../relations/use-entity-links.js";
import type { EntityLinksState } from "../../relations/types.js";
import { subscribeEventsChanged } from "../subscribe-events-changed.js";

export const useEventLinks = (
  eventId: string | undefined,
  familyId: string | undefined,
): EntityLinksState => useEntityLinks("calendar-event", eventId, familyId, subscribeEventsChanged);
