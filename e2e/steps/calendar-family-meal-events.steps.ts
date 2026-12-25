// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { dayFromToday } from "../support/day-from-today.js";
import { eventually } from "../support/eventually.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import {
  changeFamilyMealEaters,
  familyHeaders,
  familyItemsOn,
  planFamilyMeal,
} from "../support/food-family-meal-plan-helpers.js";
import { knownPlanItem, PLANS_PATH } from "../support/food-meal-plan-helpers.js";
import { calendarIdNamed, eventsIn } from "../support/meal-plan-calendar.js";
import type { FoodKey } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const DELIVERY_TIMEOUT_MS = 10_000;

const planFamilyMealInDays = async (
  world: ScenarioWorld,
  days: number,
  foodType: string,
  eaters: readonly FoodKey[],
): Promise<void> => {
  await planFamilyMeal(world, "food", dayFromToday(days), foodType, eaters);
  expect(world.response?.status).toBe(201);
};

const familyMealInDays = async (
  world: ScenarioWorld,
  days: number,
): Promise<{ id: string; date: string }> => {
  const date = dayFromToday(days);
  const [meal] = await familyItemsOn(world, "food", date);
  expect(meal, `no family meal is planned on ${date}`).toBeDefined();
  return { id: meal?.id ?? "", date };
};

const removeFamilyMeal = async (
  world: ScenarioWorld,
  meal: { readonly id: string; readonly date: string },
): Promise<void> => {
  const response = await world.api.delete(`${PLANS_PATH}/${meal.date}/items/${meal.id}`, {
    headers: familyHeaders(world, "food"),
    failOnStatusCode: false,
  });
  expect(response.ok()).toBe(true);
};

const expectEventTitles = async (
  world: ScenarioWorld,
  key: FoodKey,
  calendarName: string,
  titles: readonly string[],
): Promise<void> => {
  await eventually(
    async () => {
      const events = await eventsIn(world, calendarName, key);
      expect(events.map((event) => event.title).sort()).toEqual([...titles].sort());
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );
};

const expectEventCount = async (
  world: ScenarioWorld,
  key: FoodKey,
  calendarName: string,
  count: number,
): Promise<void> => {
  await eventually(
    async () => expect(await eventsIn(world, calendarName, key)).toHaveLength(count),
    { timeout: DELIVERY_TIMEOUT_MS },
  );
};

Given("both people have a {string} calendar", async ({ world }, calendar: string) => {
  for (const key of ["food", "foodOther"] as const) {
    await eventually(() => calendarIdNamed(world, calendar, key), {
      timeout: DELIVERY_TIMEOUT_MS,
    });
  }
});

Given(
  "the person has planned the family meal in {int} days as {string} to be eaten by the person",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealInDays(world, days, foodType, ["food"]);
  },
);

Given(
  "the person has planned the family meal in {int} days as {string} to be eaten by both people",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealInDays(world, days, foodType, ["food", "foodOther"]);
  },
);

Given(
  "the person has planned the family meal in {int} days as {string} for everyone",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealInDays(world, days, foodType, []);
  },
);

Given(
  "the person has planned the family meal {int} days ago as {string} for everyone",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealInDays(world, -days, foodType, []);
  },
);

When(
  "the person plans the family meal in {int} days as {string} to be eaten by the person",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealInDays(world, days, foodType, ["food"]);
  },
);

When(
  "the person plans the family meal in {int} days as {string} for everyone",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealInDays(world, days, foodType, []);
  },
);

When("the person changes the family meal to be eaten by the other person", async ({ world }) => {
  await changeFamilyMealEaters(world, knownPlanItem(world), ["foodOther"]);
});

When(
  "the person changes the family meal in {int} days to be eaten by both people",
  async ({ world }, days: number) => {
    await changeFamilyMealEaters(world, await familyMealInDays(world, days), ["food", "foodOther"]);
  },
);

When("the person removes the family meal", async ({ world }) => {
  await removeFamilyMeal(world, knownPlanItem(world));
});

When("the person removes the family meal of {int} days ago", async ({ world }, days: number) => {
  await removeFamilyMeal(world, await familyMealInDays(world, -days));
});

Then(
  "the person's {string} calendar has the events {string} and {string}",
  async ({ world }, calendar: string, first: string, second: string) => {
    await expectEventTitles(world, "food", calendar, [first, second]);
  },
);

Then(
  "the other person's {string} calendar has the events {string} and {string}",
  async ({ world }, calendar: string, first: string, second: string) => {
    await expectEventTitles(world, "foodOther", calendar, [first, second]);
  },
);

Then("the other person's {string} calendar is empty", async ({ world }, calendar: string) => {
  await expectEventCount(world, "foodOther", calendar, 0);
});

Then(
  "the person's {string} calendar has {int} events",
  async ({ world }, calendar: string, count: number) => {
    await expectEventCount(world, "food", calendar, count);
  },
);

Then(
  "the other person's {string} calendar has {int} events",
  async ({ world }, calendar: string, count: number) => {
    await expectEventCount(world, "foodOther", calendar, count);
  },
);
