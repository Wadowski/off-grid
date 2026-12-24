// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { ensureOats } from "../support/ensure-oats.js";
import { eventually } from "../support/eventually.js";
import { waitForOwnNotifications } from "../support/factories/notifications.js";
import { eventBodyOf, readEvent } from "../support/factories/calendar-events.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { bearer, knownMeal, MEALS_PATH, personOf } from "../support/food-meal-helpers.js";
import { knownPlanItem, PLANS_PATH } from "../support/food-meal-plan-helpers.js";
import { calendarIdNamed, eventsIn, MEAL_PLAN_CALENDAR } from "../support/meal-plan-calendar.js";
import type { FoodMealBody, FoodPlanItemBody, FoodPlanListBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const DAY_MS = 24 * 60 * 60 * 1000;
const DELIVERY_TIMEOUT_MS = 10_000;
const REMINDER_TIMEOUT_MS = 45_000;
const REMINDER_SCENARIO_TIMEOUT_MS = 90_000;

const dayFromToday = (days: number): string =>
  new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10);

const dayBefore = (date: string): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);

const createMealWithPrepStep = async (
  world: ScenarioWorld,
  title: string,
  prepLabel: string,
  prepLeadTimeMinutes: number,
): Promise<void> => {
  await eventually(() => calendarIdNamed(world, MEAL_PLAN_CALENDAR), {
    timeout: DELIVERY_TIMEOUT_MS,
  });
  const response = await world.api.post(MEALS_PATH, {
    headers: bearer(personOf(world, "food")),
    data: {
      title,
      servings: 2,
      ingredients: [{ ingredientId: await ensureOats(world), quantity: 50 }],
      steps: [{ instruction: prepLabel, prepLabel, prepLeadTimeMinutes }],
    },
  });
  expect(response.status()).toBe(201);
  const meal = (await response.json()) as FoodMealBody;
  world.foodMeal = { id: meal.id, versionNumber: meal.currentVersionNumber };
  world.foodPrepLabel = prepLabel;
};

const planMealOn = async (
  world: ScenarioWorld,
  date: string,
  foodType: string,
  startTime: string,
): Promise<void> => {
  const response = await world.api.post(`${PLANS_PATH}/${date}/items`, {
    headers: bearer(personOf(world, "food")),
    data: { mealId: knownMeal(world).id, foodType, startTime },
  });
  expect(response.status()).toBe(201);
  const item = (await response.json()) as FoodPlanItemBody;
  world.foodPlanItem = { id: item.id, date: item.date };
};

const expectEvent = async (
  world: ScenarioWorld,
  calendarName: string,
  title: string,
  startsAt?: string,
): Promise<void> => {
  await eventually(
    async () => {
      const matching = (await eventsIn(world, calendarName)).filter(
        (event) => event.title === title,
      );
      expect(matching).toHaveLength(1);
      if (startsAt !== undefined) {
        expect(Date.parse(matching[0]?.startsAt ?? "")).toBe(Date.parse(startsAt));
      }
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );
};

Given(
  "the person has created the meal {string} with the prep step {string} {int} hours ahead",
  async ({ world }, title: string, prepLabel: string, hours: number) => {
    await createMealWithPrepStep(world, title, prepLabel, hours * 60);
  },
);

Given(
  "the person has created the meal {string} with the prep step {string} {int} days ahead",
  async ({ world }, title: string, prepLabel: string, days: number) => {
    await createMealWithPrepStep(world, title, prepLabel, days * 24 * 60);
  },
);

Given(
  "the person has planned the meal in {int} days as {string} at {string}",
  async ({ world }, days: number, foodType: string, startTime: string) => {
    await planMealOn(world, dayFromToday(days), foodType, startTime);
    const prepTitleStart = `${world.foodPrepLabel} for ${foodType}:`;
    await eventually(
      async () => {
        const titles = (await eventsIn(world, MEAL_PLAN_CALENDAR)).map((event) => event.title);
        expect(titles.filter((title) => title.startsWith(prepTitleStart))).toHaveLength(1);
      },
      { timeout: DELIVERY_TIMEOUT_MS },
    );
  },
);

When(
  "the person plans the meal in {int} days as {string} at {string}",
  async ({ world }, days: number, foodType: string, startTime: string) => {
    await planMealOn(world, dayFromToday(days), foodType, startTime);
  },
);

When(
  "the person plans the meal for yesterday as {string} at {string}",
  async ({ world }, foodType: string, startTime: string) => {
    await planMealOn(world, dayFromToday(-1), foodType, startTime);
  },
);

When(
  "the person moves the planned meal to the day {int} days from today",
  async ({ world }, days: number) => {
    const item = knownPlanItem(world);
    const headers = bearer(personOf(world, "food"));
    const listed = await world.api.get(`${PLANS_PATH}?from=${item.date}&to=${item.date}`, {
      headers,
    });
    const { plans } = (await listed.json()) as FoodPlanListBody;
    const version = plans
      .flatMap((plan) => plan.items)
      .find((candidate) => candidate.id === item.id)?.version;
    const date = dayFromToday(days);
    const response = await world.api.post(`${PLANS_PATH}/${item.date}/items/${item.id}/move`, {
      headers,
      data: { version, date },
    });
    expect(response.status()).toBe(200);
    world.foodPlanItem = { id: item.id, date };
  },
);

When("the person changes the planned meal time to {string}", async ({ world }, time: string) => {
  const item = knownPlanItem(world);
  const headers = bearer(personOf(world, "food"));
  const listed = await world.api.get(`${PLANS_PATH}?from=${item.date}&to=${item.date}`, {
    headers,
  });
  const { plans } = (await listed.json()) as FoodPlanListBody;
  const version = plans
    .flatMap((plan) => plan.items)
    .find((candidate) => candidate.id === item.id)?.version;
  const response = await world.api.patch(`${PLANS_PATH}/${item.date}/items/${item.id}`, {
    headers,
    data: { version, startTime: time },
  });
  expect(response.status()).toBe(200);
});

Then(
  "the person's {string} calendar has the event {string}",
  async ({ world }, calendar: string, title: string) => {
    await expectEvent(world, calendar, title);
  },
);

Then(
  "the person's {string} calendar has the event {string} at {string} on the day of the meal",
  async ({ world }, calendar: string, title: string, time: string) => {
    await expectEvent(world, calendar, title, `${knownPlanItem(world).date}T${time}:00Z`);
  },
);

Then(
  "the person's {string} calendar has the event {string} at {string} {int} days from today",
  async ({ world }, calendar: string, title: string, time: string, days: number) => {
    await expectEvent(world, calendar, title, `${dayFromToday(days)}T${time}:00Z`);
  },
);

Then(
  "the person's {string} calendar has the event {string} at {string} on the day before the meal",
  async ({ world }, calendar: string, title: string, time: string) => {
    await expectEvent(
      world,
      calendar,
      title,
      `${dayBefore(knownPlanItem(world).date)}T${time}:00Z`,
    );
  },
);

Then("the person's {string} calendar is empty", async ({ world }, calendar: string) => {
  await eventually(async () => expect(await eventsIn(world, calendar)).toEqual([]), {
    timeout: DELIVERY_TIMEOUT_MS,
  });
});

Then("the person gets an event reminder notification", async ({ world, $testInfo }) => {
  $testInfo.setTimeout(REMINDER_SCENARIO_TIMEOUT_MS);
  await waitForOwnNotifications(
    world.api,
    personOf(world, "food").session,
    (list) => list.notifications.some((notification) => notification.type === "event-reminder"),
    REMINDER_TIMEOUT_MS,
  );
});

Then("the event {string} reminds the person when it starts", async ({ world }, title: string) => {
  const event = (await eventsIn(world, MEAL_PLAN_CALENDAR)).find(
    (candidate) => candidate.title === title,
  );
  const response = await readEvent(world.api, personOf(world, "food").session, event?.id ?? "");
  expect((await eventBodyOf(response)).reminderOffsetsMinutes).toEqual([0]);
});
