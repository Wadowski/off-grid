// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { knownMeal, personOf, recordResponse } from "./food-meal-helpers.js";
import { PLANS_PATH, planBearer, rememberPlanItem } from "./food-meal-plan-helpers.js";
import type { ScenarioWorld } from "./fixtures.js";
import type { FoodFamilyPlanItemBody, FoodKey, FoodPlanListBody } from "./types.js";

export const familyIdOf = (world: ScenarioWorld): string => {
  const family = world.families[0];
  if (family === undefined) {
    throw new Error("No family is known in this scenario.");
  }
  return family.id;
};

export const familyHeaders = (world: ScenarioWorld, key: FoodKey): Record<string, string> => ({
  ...planBearer(personOf(world, key)),
  "x-offgrid-family-id": familyIdOf(world),
});

export const planFamilyMeal = async (
  world: ScenarioWorld,
  key: FoodKey,
  date: string,
  foodType: string,
  assigneeKey?: FoodKey,
): Promise<void> => {
  const assignees =
    assigneeKey === undefined
      ? {}
      : { assignees: [{ userId: personOf(world, assigneeKey).session.userId }] };
  await recordResponse(
    world,
    await world.api.post(`${PLANS_PATH}/${date}/items`, {
      headers: familyHeaders(world, key),
      data: { scope: "family", mealId: knownMeal(world).id, foodType, ...assignees },
      failOnStatusCode: false,
    }),
  );
  rememberPlanItem(world);
};

export const askForFamilyPlan = async (
  world: ScenarioWorld,
  key: FoodKey,
  date: string,
): Promise<void> =>
  recordResponse(
    world,
    await world.api.get(`${PLANS_PATH}?from=${date}&to=${date}&scope=family`, {
      headers: familyHeaders(world, key),
      failOnStatusCode: false,
    }),
  );

export const familyItemsOn = async (
  world: ScenarioWorld,
  key: FoodKey,
  date: string,
): Promise<FoodFamilyPlanItemBody[]> => {
  await askForFamilyPlan(world, key, date);
  expect(world.response?.status).toBe(200);
  const list = world.response?.body as FoodPlanListBody;
  return (list.plans[0]?.items ?? []) as FoodFamilyPlanItemBody[];
};
