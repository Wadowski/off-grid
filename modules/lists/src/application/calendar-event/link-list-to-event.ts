// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LIST_EVENT_LINK_ATTEMPTS, LIST_EVENT_LINK_RETRY_DELAY_MS } from "../../constants.js";
import type { ListCalendarPorts, LinkPortOutcome } from "../../types.js";

export const linkListToEvent = async (
  ports: ListCalendarPorts,
  listId: string,
  eventId: string,
): Promise<LinkPortOutcome> => {
  for (let attempt = 1; ; attempt += 1) {
    const outcome = await ports.linkListToEvent(listId, eventId);
    if (outcome.outcome !== "not-visible" || attempt >= LIST_EVENT_LINK_ATTEMPTS) {
      return outcome;
    }
    await ports.pause(LIST_EVENT_LINK_RETRY_DELAY_MS);
  }
};
