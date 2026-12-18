// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyCreatedV1, userCreatedV1 } from "@offgrid/contracts";
import { provisionSystemCalendars } from "../../application/system-resources/provision-system-calendars.js";
import { SYSTEM_CALENDAR_REGISTRY } from "../../domain/system-resources/system-resource-registry.js";
import { requireEventFamilyId } from "@offgrid/event-bus";
import type { CalendarSubscriberContext } from "../../types.js";

export const registerSystemCalendarSubscribers = (context: CalendarSubscriberContext): void => {
  context.eventBus.subscribe({
    name: "calendar-system-calendars-from-user-created",
    event: userCreatedV1,
    runAs: "calendar",
    handler: (event) =>
      context.db.$transaction((tx) =>
        provisionSystemCalendars(tx, SYSTEM_CALENDAR_REGISTRY, "user", {
          userId: event.payload.userId,
        }),
      ),
  });
  context.eventBus.subscribe({
    name: "calendar-system-calendars-from-family-created",
    event: familyCreatedV1,
    runAs: "calendar",
    handler: (event) =>
      context.db.$transaction((tx) =>
        provisionSystemCalendars(tx, SYSTEM_CALENDAR_REGISTRY, "family", {
          familyId: requireEventFamilyId(event.familyId),
        }),
      ),
  });
};
