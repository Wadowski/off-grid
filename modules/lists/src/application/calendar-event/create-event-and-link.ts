// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Logger } from "@offgrid/observability";
import type {
  CreateListCalendarEventInput,
  ListCalendarEventOutcome,
  ListCalendarPorts,
} from "../../types.js";
import { linkListToEvent } from "./link-list-to-event.js";
import { removeOrphanEvent } from "./remove-orphan-event.js";

export const createEventAndLink = async (
  ports: ListCalendarPorts,
  logger: Logger,
  listId: string,
  listTitle: string,
  input: CreateListCalendarEventInput,
): Promise<ListCalendarEventOutcome> => {
  const { calendarId, ...eventFields } = input;
  const created = await ports.createEvent(calendarId, {
    ...eventFields,
    title: input.title ?? listTitle,
  });
  if (created.outcome !== "created") {
    return created.outcome === "invalid" ? { outcome: "invalid" } : { outcome: created.outcome };
  }
  const linked = await linkListToEvent(ports, listId, created.event.id);
  if (linked.outcome === "linked") {
    return { outcome: "created", event: created.event, link: linked.link };
  }
  await removeOrphanEvent(ports, logger, created.event.id);
  if (linked.outcome === "refused" && linked.status === 403) {
    return { outcome: "forbidden" };
  }
  return { outcome: "link-failed" };
};
