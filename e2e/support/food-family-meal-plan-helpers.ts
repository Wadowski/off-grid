// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { eventually } from "./eventually.js";
import { knownMeal, personOf, recordResponse } from "./food-meal-helpers.js";
import { PLANS_PATH, planBearer, rememberPlanItem } from "./food-meal-plan-helpers.js";
import type { ScenarioWorld } from "./fixtures.js";
import type { FoodFamilyPlanItemBody, FoodKey, FoodPlanListBody } from "./types.js";

export const ACCESS_PATH = "/api/food/meal-plan-access";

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

export const waitForFamilyMembers = async (
  world: ScenarioWorld,
  key: FoodKey,
  count: number,
): Promise<void> => {
  await eventually(
    async () => {
      const response = await world.api.get(ACCESS_PATH, {
        headers: familyHeaders(world, key),
        failOnStatusCode: false,
      });
      expect(response.status()).toBe(200);
      expect(((await response.json()) as { members: unknown[] }).members).toHaveLength(count);
    },
    { timeout: 15_000 },
  );
};

export const allowOnlyViewing = async (
  world: ScenarioWorld,
  adminKey: FoodKey,
  memberKey: FoodKey,
): Promise<void> => {
  const userId = personOf(world, memberKey).session.userId;
  await eventually(
    async () => {
      const response = await world.api.put(`${ACCESS_PATH}/${userId}`, {
        headers: familyHeaders(world, adminKey),
        data: { access: "view" },
        failOnStatusCode: false,
      });
      expect(response.status()).toBe(200);
    },
    { timeout: 15_000 },
  );
};

export const planFamilyMeal = async (
  world: ScenarioWorld,
  key: FoodKey,
  date: string,
  foodType: string,
  eaters: readonly FoodKey[] = [],
  servings?: number,
): Promise<void> => {
  const assignees =
    eaters.length === 0
      ? {}
      : {
          assignees: eaters.map((eater) => ({
            userId: personOf(world, eater).session.userId,
            ...(servings === undefined ? {} : { servings }),
          })),
        };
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

export const changeFamilyMealEaters = async (
  world: ScenarioWorld,
  meal: { readonly id: string; readonly date: string },
  eaters: readonly FoodKey[],
): Promise<void> => {
  const items = await familyItemsOn(world, "food", meal.date);
  await recordResponse(
    world,
    await world.api.put(`${PLANS_PATH}/${meal.date}/items/${meal.id}/assignees`, {
      headers: familyHeaders(world, "food"),
      data: {
        version: items.find((item) => item.id === meal.id)?.version,
        assignees: eaters.map((eater) => ({ userId: personOf(world, eater).session.userId })),
      },
      failOnStatusCode: false,
    }),
  );
  expect(world.response?.status).toBe(200);
};
