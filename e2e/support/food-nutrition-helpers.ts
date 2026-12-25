// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIResponse } from "@playwright/test";
import type { ScenarioWorld } from "./fixtures.js";
import { familyHeaders } from "./food-family-meal-plan-helpers.js";
import { bearer, personOf, recordResponse } from "./food-meal-helpers.js";
import type { FoodKey, FoodNutritionBody } from "./types.js";

const NUTRITION_PATH = "/api/food/nutrition";

const nutritionUrl = (world: ScenarioWorld, member: FoodKey, from: string, to: string): string =>
  `${NUTRITION_PATH}?member=${personOf(world, member).session.userId}&from=${from}&to=${to}`;

export const askForNutrition = async (
  world: ScenarioWorld,
  viewer: FoodKey,
  member: FoodKey,
  from: string,
  to: string,
): Promise<APIResponse> =>
  world.api.get(nutritionUrl(world, member, from, to), {
    headers: familyHeaders(world, viewer),
    failOnStatusCode: false,
  });

export const askForNutritionFromOwnFamily = async (
  world: ScenarioWorld,
  viewer: FoodKey,
  member: FoodKey,
  from: string,
  to: string,
): Promise<void> =>
  recordResponse(
    world,
    await world.api.get(nutritionUrl(world, member, from, to), {
      headers: {
        ...bearer(personOf(world, viewer)),
        "x-offgrid-family-id": world.families[1]?.id ?? "",
      },
      failOnStatusCode: false,
    }),
  );

export const energyOf = (totals: FoodNutritionBody["totals"]): number | undefined =>
  totals.find((total) => total.code === "energy")?.amount;
