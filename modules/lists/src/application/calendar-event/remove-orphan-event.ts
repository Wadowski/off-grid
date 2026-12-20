// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Logger } from "@offgrid/observability";
import { LIST_EVENT_REMOVE_ATTEMPTS } from "../../constants.js";
import type { ListCalendarPorts } from "../../types.js";

export const removeOrphanEvent = async (
  ports: ListCalendarPorts,
  logger: Logger,
  eventId: string,
): Promise<boolean> => {
  for (let attempt = 1; attempt <= LIST_EVENT_REMOVE_ATTEMPTS; attempt += 1) {
    const outcome = await ports.removeEvent(eventId);
    if (outcome.outcome === "removed") {
      return true;
    }
  }
  logger.error("list calendar event left in the calendar after failed removal", {
    eventId,
    attempts: LIST_EVENT_REMOVE_ATTEMPTS,
  });
  return false;
};
