// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { expect, type Locator, type Page } from "@playwright/test";
import type { ScenarioWorld } from "./fixtures.js";
import type { DiscoveryMeal, FoodKey } from "./types.js";
import { MEALS_PATH, bearer, personOf } from "./food-meal-helpers.js";

const INGREDIENTS_PATH = "/api/food/ingredients";

const tags = new WeakMap<ScenarioWorld, string>();
const meals = new WeakMap<ScenarioWorld, Map<string, DiscoveryMeal>>();

export const scenarioTag = (world: ScenarioWorld): string => {
  const tag = tags.get(world) ?? randomUUID().slice(0, 8);
  tags.set(world, tag);
  return tag;
};

export const discoveryMeal = (world: ScenarioWorld, title: string): DiscoveryMeal => {
  const meal = meals.get(world)?.get(title);
  if (meal === undefined) {
    throw new Error(`The meal "${title}" was not created in this scenario.`);
  }
  return meal;
};

export const rememberDiscoveryMeal = (
  world: ScenarioWorld,
  title: string,
  meal: DiscoveryMeal,
): void => {
  meals.set(world, (meals.get(world) ?? new Map()).set(title, meal));
  world.foodMeal = { id: meal.id, versionNumber: 1 };
};

export const createDiscoveryIngredient = async (
  world: ScenarioWorld,
  details: Record<string, unknown> = {},
): Promise<string> => {
  const response = await world.api.post(INGREDIENTS_PATH, {
    headers: bearer(personOf(world, "food")),
    data: {
      name: `Ingredient ${randomUUID().slice(0, 8)}`,
      categoryCode: "grains",
      unit: "g",
      ...details,
    },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(201);
  return ((await response.json()) as { id: string }).id;
};

export const createDiscoveryMeal = async (
  world: ScenarioWorld,
  title: string,
  details: Record<string, unknown> = {},
  key: FoodKey = "food",
): Promise<DiscoveryMeal> => {
  const tagged = `${title} ${scenarioTag(world)}`;
  const { typeCodes, ...content } = details;
  const ingredients = content.ingredients ?? [
    { ingredientId: await createDiscoveryIngredient(world), quantity: 50 },
  ];
  const response = await world.api.post(MEALS_PATH, {
    headers: bearer(personOf(world, key)),
    data: { title: tagged, servings: 2, ...content, ingredients },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(201);
  const meal = { id: ((await response.json()) as { id: string }).id, title: tagged };
  if (typeCodes !== undefined) {
    const typed = await world.api.put(`${MEALS_PATH}/${meal.id}/types`, {
      headers: bearer(personOf(world, key)),
      data: { typeCodes },
      failOnStatusCode: false,
    });
    expect(typed.ok(), "the meal types could not be set").toBe(true);
  }
  rememberDiscoveryMeal(world, title, meal);
  return meal;
};

export const searchDiscovery = async (page: Page, text: string): Promise<void> => {
  await page.getByLabel("Search meals", { exact: true }).fill(text);
};

export const mealCard = (page: Page, mealId: string): Locator =>
  page.getByTestId("meal-card").filter({ has: page.locator(`a[href="/meals/${mealId}"]`) });
