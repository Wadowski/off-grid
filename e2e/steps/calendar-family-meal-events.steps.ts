// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { familyHeaders, familyItemsOn } from "../support/food-family-meal-plan-helpers.js";
import { knownPlanItem, PLANS_PATH, rememberPlanItem } from "../support/food-meal-plan-helpers.js";
import { knownMeal, personOf, recordResponse } from "../support/food-meal-helpers.js";
import { calendarIdNamed, eventsIn, MEAL_PLAN_CALENDAR } from "../support/meal-plan-calendar.js";
import type { FoodKey } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const DAY_MS = 24 * 60 * 60 * 1000;
const DELIVERY_TIMEOUT_MS = 10_000;

const dayFromToday = (days: number): string =>
  new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10);

const planFamilyMealEatenBy = async (
  world: ScenarioWorld,
  days: number,
  foodType: string,
  eaters: readonly FoodKey[],
): Promise<void> => {
  const assignees = eaters.map((key) => ({ userId: personOf(world, key).session.userId }));
  await recordResponse(
    world,
    await world.api.post(`${PLANS_PATH}/${dayFromToday(days)}/items`, {
      headers: familyHeaders(world, "food"),
      data: {
        scope: "family",
        mealId: knownMeal(world).id,
        foodType,
        ...(assignees.length === 0 ? {} : { assignees }),
      },
      failOnStatusCode: false,
    }),
  );
  expect(world.response?.status).toBe(201);
  rememberPlanItem(world);
};

const expectMealPlanTitles = async (
  world: ScenarioWorld,
  key: FoodKey,
  titles: readonly string[],
): Promise<void> => {
  await eventually(
    async () => {
      const events = await eventsIn(world, MEAL_PLAN_CALENDAR, key);
      expect(events.map((event) => event.title).sort()).toEqual([...titles].sort());
    },
    { timeout: DELIVERY_TIMEOUT_MS },
  );
};

const expectMealPlanEventCount = async (
  world: ScenarioWorld,
  key: FoodKey,
  count: number,
): Promise<void> => {
  await eventually(
    async () => expect(await eventsIn(world, MEAL_PLAN_CALENDAR, key)).toHaveLength(count),
    { timeout: DELIVERY_TIMEOUT_MS },
  );
};

Given("both people have a Meal plan calendar", async ({ world }) => {
  for (const key of ["food", "foodOther"] as const) {
    await eventually(() => calendarIdNamed(world, MEAL_PLAN_CALENDAR, key), {
      timeout: DELIVERY_TIMEOUT_MS,
    });
  }
});

When(
  "the person plans the family meal in {int} days as {string} to be eaten by the person",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealEatenBy(world, days, foodType, ["food"]);
  },
);

When(
  "the person plans the family meal in {int} days as {string} to be eaten by both people",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealEatenBy(world, days, foodType, ["food", "foodOther"]);
  },
);

When(
  "the person plans the family meal in {int} days as {string} for everyone",
  async ({ world }, days: number, foodType: string) => {
    await planFamilyMealEatenBy(world, days, foodType, []);
  },
);

When("the person changes the family meal to be eaten by the other person", async ({ world }) => {
  const item = knownPlanItem(world);
  const current = (await familyItemsOn(world, "food", item.date))[0];
  const response = await world.api.put(`${PLANS_PATH}/${item.date}/items/${item.id}/assignees`, {
    headers: familyHeaders(world, "food"),
    data: {
      version: current?.version,
      assignees: [{ userId: personOf(world, "foodOther").session.userId }],
    },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
});

When("the person removes the family meal", async ({ world }) => {
  const item = knownPlanItem(world);
  const response = await world.api.delete(`${PLANS_PATH}/${item.date}/items/${item.id}`, {
    headers: familyHeaders(world, "food"),
    failOnStatusCode: false,
  });
  expect(response.ok()).toBe(true);
});

Then(
  "the person's Meal plan calendar has the events {string} and {string}",
  async ({ world }, first: string, second: string) => {
    await expectMealPlanTitles(world, "food", [first, second]);
  },
);

Then(
  "the other person's Meal plan calendar has the events {string} and {string}",
  async ({ world }, first: string, second: string) => {
    await expectMealPlanTitles(world, "foodOther", [first, second]);
  },
);

Then("the person's Meal plan calendar has no events", async ({ world }) => {
  await expectMealPlanEventCount(world, "food", 0);
});

Then("the other person's Meal plan calendar has no events", async ({ world }) => {
  await expectMealPlanEventCount(world, "foodOther", 0);
});

Then("the person's Meal plan calendar has {int} events", async ({ world }, count: number) => {
  await expectMealPlanEventCount(world, "food", count);
});

Then("the other person's Meal plan calendar has {int} events", async ({ world }, count: number) => {
  await expectMealPlanEventCount(world, "foodOther", count);
});
