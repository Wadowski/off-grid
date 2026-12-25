// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventListSchema } from "@offgrid/contracts";
import { listEventsOf } from "./factories/calendar-events.js";
import { listCalendars } from "./factories/calendar.js";
import { eventually } from "./eventually.js";
import type { ScenarioWorld } from "./fixtures.js";
import { personOf } from "./food-meal-helpers.js";
import type { FoodKey } from "./types.js";

export const MEAL_PLAN_CALENDAR = "Meal plan";
export const DELIVERY_TIMEOUT_MS = 10_000;

const CALENDAR_CREATION_TIMEOUT_MS = 10_000;

export const calendarIdNamed = async (
  world: ScenarioWorld,
  name: string,
  key: FoodKey = "food",
): Promise<string> => {
  const calendars = await listCalendars(world.api, personOf(world, key).session);
  const found = calendars.find((calendar) => calendar.name === name);
  if (found === undefined) {
    throw new Error(`The calendar "${name}" is not there yet.`);
  }
  return found.id;
};

export const waitForCalendar = (
  world: ScenarioWorld,
  name: string,
  key: FoodKey = "food",
): Promise<string> =>
  eventually(() => calendarIdNamed(world, name, key), { timeout: CALENDAR_CREATION_TIMEOUT_MS });

export const eventsIn = async (
  world: ScenarioWorld,
  calendarName: string,
  key: FoodKey = "food",
): Promise<{ id: string; title: string; startsAt: string; endsAt: string }[]> => {
  const calendarId = await calendarIdNamed(world, calendarName, key);
  const response = await listEventsOf(world.api, personOf(world, key).session, calendarId);
  const { events } = calendarEventListSchema.parse(await response.json());
  return events.flatMap(({ id, title, startsAt, endsAt, isAllDay }) =>
    isAllDay ? [] : [{ id, title, startsAt, endsAt }],
  );
};
