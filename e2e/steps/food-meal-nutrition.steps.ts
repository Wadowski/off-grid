// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { MEALS_PATH, bearer, personOf, recordResponse } from "../support/food-meal-helpers.js";
import type { FoodIngredientBody, FoodMealBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const INGREDIENTS_PATH = "/api/food/ingredients";

const idsByName = new WeakMap<ScenarioWorld, Map<string, string>>();

const idsOf = (world: ScenarioWorld): Map<string, string> => {
  const existing = idsByName.get(world);
  if (existing !== undefined) {
    return existing;
  }
  const created = new Map<string, string>();
  idsByName.set(world, created);
  return created;
};

const mealIdsByTitle = new WeakMap<ScenarioWorld, Map<string, string>>();

const mealIdOf = (world: ScenarioWorld, title: string): string => {
  const id = mealIdsByTitle.get(world)?.get(title);
  if (id === undefined) {
    throw new Error(`No meal "${title}" was created in this scenario.`);
  }
  return id;
};

const idOf = (world: ScenarioWorld, name: string): string => {
  const id = idsOf(world).get(name);
  if (id === undefined) {
    throw new Error(`No ingredient "${name}" was created in this scenario.`);
  }
  return id;
};

const createIngredient = async (
  world: ScenarioWorld,
  name: string,
  extra: Record<string, unknown>,
): Promise<void> => {
  const response = await world.api.post(INGREDIENTS_PATH, {
    headers: bearer(personOf(world, "food")),
    data: { name, categoryCode: "grains", unit: "g", ...extra },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(201);
  const ingredient = (await response.json()) as FoodIngredientBody;
  idsOf(world).set(name, ingredient.id);
};

const MACRO_CODES = [
  "energy",
  "carbohydrates",
  "sugars",
  "protein",
  "fat",
  "saturated_fat",
  "fiber",
  "salt",
];

const energy = (amount: number) => [{ code: "energy", amount }];

const parseLines = (
  world: ScenarioWorld,
  text: string,
): { ingredientId: string; quantity: number }[] =>
  text.split(",").map((part) => {
    const match = /^\s*(\d+(?:\.\d+)?) g (.+?)\s*$/.exec(part);
    if (match === null) {
      throw new Error(`Cannot read the ingredient line "${part}".`);
    }
    return { ingredientId: idOf(world, match[2] ?? ""), quantity: Number(match[1]) };
  });

const nutritionBody = (
  world: ScenarioWorld,
): {
  nutrients: { code: string; amountPerServing: number; partial: boolean }[];
  allergenCodes: string[];
  dietTypeCodes: string[];
} => {
  expect(world.response?.status).toBe(200);
  return world.response?.body as ReturnType<typeof nutritionBody>;
};

Given(
  "the person has the ingredient {string} with {float} kcal of energy per 100 g",
  async ({ world }, name: string, kcal: number) => {
    await createIngredient(world, name, { nutrients: energy(kcal) });
  },
);

Given(
  "the person has the ingredient {string} with no energy value",
  async ({ world }, name: string) => {
    await createIngredient(world, name, {});
  },
);

Given(
  "the person has the ingredient {string} with every macro value per 100 g",
  async ({ world }, name: string) => {
    await createIngredient(world, name, {
      nutrients: MACRO_CODES.map((code) => ({ code, amount: 10 })),
    });
  },
);

Given(
  "the person has the ingredient {string} with the allergen {string}",
  async ({ world }, name: string, allergen: string) => {
    await createIngredient(world, name, { allergenCodes: [allergen] });
  },
);

Given(
  "the person has the ingredient {string} for the diet type {string}",
  async ({ world }, name: string, dietType: string) => {
    await createIngredient(world, name, { dietTypeCodes: [dietType] });
  },
);

Given(
  "the person has created the meal {string} with the ingredients {string} and {int} servings",
  async ({ world }, title: string, lines: string, servings: number) => {
    const response = await world.api.post(MEALS_PATH, {
      headers: bearer(personOf(world, "food")),
      data: { title, servings, ingredients: parseLines(world, lines) },
      failOnStatusCode: false,
    });
    expect(response.status()).toBe(201);
    const meal = (await response.json()) as FoodMealBody;
    world.foodMeal = { id: meal.id, versionNumber: meal.currentVersionNumber };
    mealIdsByTitle.set(world, new Map([...(mealIdsByTitle.get(world) ?? []), [title, meal.id]]));
  },
);

When(
  "the person opens the nutrition of version 1 of {string}",
  async ({ world }, title: string) => {
    await recordResponse(
      world,
      await world.api.get(`${MEALS_PATH}/${mealIdOf(world, title)}/versions/1/nutrition`, {
        headers: bearer(personOf(world, "food")),
        failOnStatusCode: false,
      }),
    );
  },
);

When(
  "the person corrects {string} to {float} kcal of energy per 100 g",
  async ({ world }, name: string, kcal: number) => {
    const id = idOf(world, name);
    const current = await world.api.get(`${INGREDIENTS_PATH}/${id}`, {
      headers: bearer(personOf(world, "food")),
    });
    const { version } = (await current.json()) as { version: number };
    await recordResponse(
      world,
      await world.api.patch(`${INGREDIENTS_PATH}/${id}`, {
        headers: bearer(personOf(world, "food")),
        data: { version, name, nutrients: energy(kcal) },
        failOnStatusCode: false,
      }),
    );
  },
);

Then("the energy per serving is {float} kcal", ({ world }, kcal: number) => {
  const energyTotal = nutritionBody(world).nutrients.find((nutrient) => nutrient.code === "energy");
  expect(energyTotal?.amountPerServing).toBeCloseTo(kcal, 4);
});

Then("the energy total is marked as partial", ({ world }) => {
  const energyTotal = nutritionBody(world).nutrients.find((nutrient) => nutrient.code === "energy");
  expect(energyTotal?.partial).toBe(true);
});

Then("the allergens are {string} and {string}", ({ world }, first: string, second: string) => {
  expect(nutritionBody(world).allergenCodes).toEqual([first, second].sort());
});

Then("the meal is not shown as vegan", ({ world }) => {
  expect(nutritionBody(world).dietTypeCodes).not.toContain("vegan");
});
