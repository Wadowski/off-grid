// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyCreatedV1, userCreatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { requireEventFamilyId, type EventOf } from "@offgrid/event-bus";
import { provisionSystemCalendars } from "../../application/system-resources/provision-system-calendars.js";
import { SYSTEM_CALENDAR_REGISTRY } from "../../domain/system-resources/system-resource-registry.js";
import type { CalendarSubscriberContext } from "../../types.js";

// The provisioning handlers. The live subscribers and the startup backfill share these, so a
// replayed creation event does exactly what the original delivery did.
export const userSystemCalendarSubscription = (db: ModuleDatabase) => ({
  name: "calendar-system-calendars-from-user-created",
  event: userCreatedV1,
  runAs: "calendar",
  handler: (event: EventOf<typeof userCreatedV1>) =>
    db.$transaction((tx) =>
      provisionSystemCalendars(tx, SYSTEM_CALENDAR_REGISTRY, "user", {
        userId: event.payload.userId,
      }),
    ),
});

export const familySystemCalendarSubscription = (db: ModuleDatabase) => ({
  name: "calendar-system-calendars-from-family-created",
  event: familyCreatedV1,
  runAs: "calendar",
  handler: (event: EventOf<typeof familyCreatedV1>) =>
    db.$transaction((tx) =>
      provisionSystemCalendars(tx, SYSTEM_CALENDAR_REGISTRY, "family", {
        familyId: requireEventFamilyId(event.familyId),
      }),
    ),
});

export const registerSystemCalendarSubscribers = (context: CalendarSubscriberContext): void => {
  context.eventBus.subscribe(userSystemCalendarSubscription(context.db));
  context.eventBus.subscribe(familySystemCalendarSubscription(context.db));
};
