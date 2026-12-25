// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { eventually } from "./eventually.js";
import type { ScenarioWorld } from "./fixtures.js";
import { bearer, MEALS_PATH, personOf } from "./food-meal-helpers.js";
import { calendarIdNamed, MEAL_PLAN_CALENDAR } from "./meal-plan-calendar.js";
import type { FoodMealBody } from "./types.js";

const CALENDAR_CREATION_TIMEOUT_MS = 10_000;

export const createMealWithPrepStep = async (
  world: ScenarioWorld,
  meal: {
    title: string;
    prepLabel: string;
    prepLeadTimeMinutes: number;
    ingredientIds: string[];
  },
): Promise<void> => {
  await eventually(() => calendarIdNamed(world, MEAL_PLAN_CALENDAR), {
    timeout: CALENDAR_CREATION_TIMEOUT_MS,
  });
  const { title, prepLabel, prepLeadTimeMinutes, ingredientIds } = meal;
  const response = await world.api.post(MEALS_PATH, {
    headers: bearer(personOf(world, "food")),
    data: {
      title,
      servings: 2,
      ingredients: ingredientIds.map((ingredientId) => ({ ingredientId, quantity: 50 })),
      steps: [{ instruction: prepLabel, prepLabel, prepLeadTimeMinutes }],
    },
  });
  expect(response.status()).toBe(201);
  const created = (await response.json()) as FoodMealBody;
  world.foodMeal = { id: created.id, versionNumber: created.currentVersionNumber };
  world.foodPrepLabel = prepLabel;
};
