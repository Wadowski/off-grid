// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import {
  changeEvent,
  createTimedEvent,
  deleteEvent,
} from "../support/factories/calendar-events.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { personOf, recordResponse } from "../support/food-meal-helpers.js";
import { knownPlanItem, planBearer, PLANS_PATH } from "../support/food-meal-plan-helpers.js";
import { openAs } from "../support/food-web-helpers.js";
import { calendarIdNamed, eventsIn, MEAL_PLAN_CALENDAR } from "../support/meal-plan-calendar.js";
import { captureScreen } from "../support/screenshots.js";
import type { FoodPlanListBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Moving meal and prep events";
const DELIVERY_TIMEOUT_MS = 10_000;

const mealPlanEvent = (world: ScenarioWorld, title: string) =>
  eventually(
    async () => {
      const found = (await eventsIn(world, MEAL_PLAN_CALENDAR)).find(
        (event) => event.title === title,
      );
      if (found === undefined) {
        throw new Error(`The event "${title}" is not there yet.`);
      }
      return found;
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );

const moveEvent = async (world: ScenarioWorld, title: string, time: string): Promise<void> => {
  const event = await mealPlanEvent(world, title);
  const startsAt = new Date(`${event.startsAt.slice(0, 10)}T${time}:00Z`);
  const length = Date.parse(event.endsAt) - Date.parse(event.startsAt);
  const response = await changeEvent(world.api, personOf(world, "food").session, event.id, {
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + length).toISOString(),
  });
  expect(response.status()).toBe(200);
};

Given(
  "the person has moved the event {string} to {string}",
  async ({ world }, title: string, time: string) => {
    await moveEvent(world, title, time);
  },
);

When(
  "the person moves the event {string} to {string}",
  async ({ world }, title: string, time: string) => {
    await moveEvent(world, title, time);
  },
);

Given(
  "the person has renamed the event {string} to {string}",
  async ({ world }, title: string, newTitle: string) => {
    const event = await mealPlanEvent(world, title);
    const response = await changeEvent(world.api, personOf(world, "food").session, event.id, {
      title: newTitle,
    });
    expect(response.status()).toBe(200);
  },
);

When(
  "the person tries to make the event {string} an all-day event",
  async ({ world }, title: string) => {
    const event = await mealPlanEvent(world, title);
    const date = event.startsAt.slice(0, 10);
    await recordResponse(
      world,
      await changeEvent(world.api, personOf(world, "food").session, event.id, {
        isAllDay: true,
        startDate: date,
        endDate: date,
      }),
    );
  },
);

Then("the person is told the event cannot be an all-day event", ({ world }) => {
  expect(world.response?.status).toBe(400);
  expect(world.response?.body).toMatchObject({ code: "VALIDATION_FAILED" });
});

Then("the planned meal is still at {string} on its day", async ({ world }, time: string) => {
  const item = knownPlanItem(world);
  const response = await world.api.get(`${PLANS_PATH}?from=${item.date}&to=${item.date}`, {
    headers: planBearer(personOf(world, "food")),
  });
  const { plans } = (await response.json()) as FoodPlanListBody;
  const planned = plans.flatMap((plan) => plan.items).find((candidate) => candidate.id === item.id);
  expect(planned?.startTime).toBe(time);
});

When("the person tries to delete the event {string}", async ({ world }, title: string) => {
  const event = await mealPlanEvent(world, title);
  await recordResponse(
    world,
    await deleteEvent(world.api, personOf(world, "food").session, event.id),
  );
});

When(
  "the person tries to add an event to the {string} calendar",
  async ({ world }, calendar: string) => {
    const calendarId = await calendarIdNamed(world, calendar);
    await recordResponse(
      world,
      await createTimedEvent(world.api, personOf(world, "food").session, calendarId, {
        title: "Snack run",
        startsAt: "2030-01-01T10:00:00Z",
        endsAt: "2030-01-01T10:30:00Z",
      }),
    );
  },
);

Then("the person is told the calendar is managed by the system", ({ world }) => {
  expect(world.response?.status).toBe(409);
  expect(world.response?.body).toMatchObject({ code: "SYSTEM_CALENDAR" });
});

When(
  "the person opens the details of the event {string}",
  async ({ page, world }, title: string) => {
    const event = await mealPlanEvent(world, title);
    await openAs(page, world, "food", `/calendar/event/${event.id}`);
  },
);

Then("the details show the planned meal {string}", async ({ page }, title: string) => {
  await expect(page.getByTestId("event-details-planned-meal")).toContainText(title);
  await captureScreen(page, "details with planned meal", FEATURE);
});

Then(
  "the person can open the planner on the day of the meal {string}",
  async ({ page, world }, title: string) => {
    await page.getByTestId("event-details-open-planner").click();
    await expect(page).toHaveURL(new RegExp(`/meals/planner\\?date=${knownPlanItem(world).date}$`));
    await expect(page.getByTestId("meal-planner-week")).toContainText(title);
  },
);
