// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { eventBodyOf, readEvent } from "../support/factories/calendar-events.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { personOf } from "../support/food-meal-helpers.js";
import { knownPlanItem } from "../support/food-meal-plan-helpers.js";
import { eventsIn, MEAL_PLAN_CALENDAR, waitForCalendar } from "../support/meal-plan-calendar.js";
import type { FoodKey } from "../support/types.js";

const { Given, Then } = createBdd(test);

const DELIVERY_TIMEOUT_MS = 10_000;
const MINUTE_MS = 60_000;

const expectOnlyEvent = async (
  world: ScenarioWorld,
  calendarName: string,
  expected: { title: string; startsAt: string; minutes: number },
): Promise<void> => {
  await eventually(
    async () => {
      const events = (await eventsIn(world, calendarName)).map((event) => ({
        title: event.title,
        startsAt: Date.parse(event.startsAt),
        minutes: (Date.parse(event.endsAt) - Date.parse(event.startsAt)) / MINUTE_MS,
      }));
      expect(events).toEqual([{ ...expected, startsAt: Date.parse(expected.startsAt) }]);
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );
};

const expectNoEventsOn = async (
  world: ScenarioWorld,
  calendarName: string,
  date: string,
  key: FoodKey,
): Promise<void> => {
  await eventually(
    async () => {
      const onDate = (await eventsIn(world, calendarName, key)).filter((event) =>
        event.startsAt.startsWith(date),
      );
      expect(onDate).toEqual([]);
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );
};

Given("the person has the {string} calendar", async ({ world }, calendar: string) => {
  await waitForCalendar(world, calendar);
});

Given("the other person has the {string} calendar", async ({ world }, calendar: string) => {
  await waitForCalendar(world, calendar, "foodOther");
});

Then(
  "the person's {string} calendar has one event {string} on {string} at {string} for {int} minutes",
  async (
    { world },
    calendar: string,
    title: string,
    date: string,
    time: string,
    minutes: number,
  ) => {
    await expectOnlyEvent(world, calendar, { title, startsAt: `${date}T${time}:00Z`, minutes });
  },
);

Then("the event links to the planned meal", async ({ world }) => {
  const [event] = await eventsIn(world, MEAL_PLAN_CALENDAR);
  const response = await readEvent(world.api, personOf(world, "food").session, event?.id ?? "");
  const item = knownPlanItem(world);
  expect((await eventBodyOf(response)).plannedMeal).toEqual({ itemId: item.id, date: item.date });
});

Then(
  "the person's {string} calendar has no events on {string}",
  async ({ world }, calendar: string, date: string) => {
    await expectNoEventsOn(world, calendar, date, "food");
  },
);

Then(
  "the other person's {string} calendar has no events on {string}",
  async ({ world }, calendar: string, date: string) => {
    await expectNoEventsOn(world, calendar, date, "foodOther");
  },
);
