// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { SignedInPerson } from "../support/factories/notifications.js";
import {
  MEALS_PATH,
  bearer,
  knownMeal,
  personOf,
  recordResponse,
} from "../support/food-meal-helpers.js";
import type { FoodMealBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const MEAL_TYPES_PATH = "/api/food/meal-types";

type MealTypeBody = { code: string; name: string };

const ownMealTitles = (world: ScenarioWorld, meals: FoodMealBody[]): string[] => {
  const ownIds = new Set(world.foodMealIds ?? []);
  return meals.filter((meal) => ownIds.has(meal.id)).map((meal) => meal.currentVersion.title);
};

const setMealTypes = async (
  world: ScenarioWorld,
  person: SignedInPerson,
  typeCodes: string[],
): Promise<void> => {
  await recordResponse(
    world,
    await world.api.put(`${MEALS_PATH}/${knownMeal(world).id}/types`, {
      headers: bearer(person),
      data: { typeCodes },
      failOnStatusCode: false,
    }),
  );
};

const searchByTypes = async (world: ScenarioWorld, typeCodes: string[]): Promise<void> => {
  const query = typeCodes.map((code) => `type=${encodeURIComponent(code)}`).join("&");
  await recordResponse(
    world,
    await world.api.get(`${MEALS_PATH}?${query}`, {
      headers: bearer(personOf(world, "food")),
      failOnStatusCode: false,
    }),
  );
};

const mealTypesOf = (world: ScenarioWorld): string[] => {
  const body = world.response?.body as FoodMealBody | undefined;
  return [...(body?.typeCodes ?? [])];
};

Then("the meal types include {string}", async ({ world }, name: string) => {
  const response = await world.api.get(MEAL_TYPES_PATH, {
    headers: bearer(personOf(world, "food")),
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
  const types = (await response.json()) as MealTypeBody[];
  expect(types.map((type) => type.name)).toContain(name);
});

When("the person adds the meal type {string}", async ({ world }, name: string) => {
  await recordResponse(
    world,
    await world.api.post(MEAL_TYPES_PATH, {
      headers: bearer(personOf(world, "food")),
      data: { name },
      failOnStatusCode: false,
    }),
  );
});

When(
  "the person sets the meal types of the meal to {string} and {string}",
  async ({ world }, first: string, second: string) => {
    await setMealTypes(world, personOf(world, "food"), [first, second]);
  },
);

When("the person sets the meal types of the meal to {string}", async ({ world }, code: string) => {
  await setMealTypes(world, personOf(world, "food"), [code]);
});

When(
  "the other person sets the meal types of the meal to {string}",
  async ({ world }, code: string) => {
    await setMealTypes(world, personOf(world, "foodOther"), [code]);
  },
);

Given(
  "the person has set the meal types of the meal to {string}",
  async ({ world }, code: string) => {
    await setMealTypes(world, personOf(world, "food"), [code]);
  },
);

Given(
  "the person has set the meal types of the meal to {string} and {string}",
  async ({ world }, first: string, second: string) => {
    await setMealTypes(world, personOf(world, "food"), [first, second]);
  },
);

Then(
  "the meal has the meal types {string} and {string}",
  ({ world }, first: string, second: string) => {
    expect(world.response?.status).toBe(200);
    expect(mealTypesOf(world)).toEqual([first, second].sort());
  },
);

Then("the meal is still at version {int}", ({ world }, versionNumber: number) => {
  expect(world.response?.status).toBe(200);
  expect(world.response?.body).toMatchObject({ currentVersionNumber: versionNumber });
});

When("the person searches meals by the meal type {string}", async ({ world }, code: string) => {
  await searchByTypes(world, [code]);
});

When(
  "the person searches meals by the meal types {string} and {string}",
  async ({ world }, first: string, second: string) => {
    await searchByTypes(world, [first, second]);
  },
);

Then("the meal search finds {string}", ({ world }, title: string) => {
  expect(world.response?.status).toBe(200);
  const body = world.response?.body as { meals: FoodMealBody[] };
  expect(ownMealTitles(world, body.meals)).toEqual([title]);
});

Then("the meal search finds {string} and {string}", ({ world }, first: string, second: string) => {
  expect(world.response?.status).toBe(200);
  const body = world.response?.body as { meals: FoodMealBody[] };
  expect(ownMealTitles(world, body.meals).sort()).toEqual([first, second].sort());
});
