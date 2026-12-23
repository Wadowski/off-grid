// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NewCalendarEventInput } from "@offgrid/contracts";
import { webListsClient } from "../../api/web-api-client.js";
import type { Calendar } from "../../calendars/types.js";
import { toListEventFamilyId } from "./to-list-event-family-id.js";

export const createListEvent = async (
  calendars: readonly Calendar[],
  listFamilyId: string | null,
  listId: string,
  calendarId: string,
  request: NewCalendarEventInput,
) => {
  const calendar = calendars.find((candidate) => candidate.id === calendarId);
  const response = await webListsClient.createListCalendarEvent(
    listId,
    { ...request, calendarId },
    toListEventFamilyId(calendar, listFamilyId),
  );
  return response.event;
};
