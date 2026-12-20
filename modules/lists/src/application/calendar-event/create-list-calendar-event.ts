// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import type {
  CreateListCalendarEventInput,
  ListCalendarEventOutcome,
  ListCalendarPorts,
  ListsActor,
} from "../../types.js";
import { createEventAndLink } from "./create-event-and-link.js";
import { loadShoppingListForEvent } from "./load-shopping-list-for-event.js";

export const createListCalendarEvent = async (
  db: ModuleDatabase,
  ports: ListCalendarPorts,
  logger: Logger,
  actor: ListsActor,
  listId: string,
  input: CreateListCalendarEventInput,
): Promise<ListCalendarEventOutcome> => {
  const list = await loadShoppingListForEvent(db, actor, listId);
  if (list.outcome !== "found") {
    return list;
  }
  return createEventAndLink(ports, logger, listId, list.value.title, input);
};
