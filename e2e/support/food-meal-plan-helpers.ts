// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SignedInPerson } from "./factories/notifications.js";
import type { ScenarioWorld } from "./fixtures.js";
import type { FoodPlanItemBody, FoodPlanListBody } from "./types.js";

export const PLANS_PATH = "/api/food/meal-plans";

export const planBearer = (person: SignedInPerson): Record<string, string> => ({
  authorization: `Bearer ${person.session.accessToken}`,
});

export const rememberPlanItem = (world: ScenarioWorld): void => {
  const body = world.response?.body as FoodPlanItemBody | undefined;
  if (world.response?.status === 201 && body?.id !== undefined) {
    world.foodPlanItem = { id: body.id, date: body.date };
  }
};

export const knownPlanItem = (world: ScenarioWorld): { id: string; date: string } => {
  if (world.foodPlanItem === undefined) {
    throw new Error("No planned meal was added in this scenario.");
  }
  return world.foodPlanItem;
};

export const lastPlanList = (world: ScenarioWorld): FoodPlanListBody => {
  const body = world.response?.body as FoodPlanListBody | undefined;
  if (body === undefined) {
    throw new Error("The last response has no plan list.");
  }
  return body;
};

export const itemsOnDay = (list: FoodPlanListBody, date: string): FoodPlanItemBody[] =>
  list.plans.find((plan) => plan.date === date)?.items ?? [];
