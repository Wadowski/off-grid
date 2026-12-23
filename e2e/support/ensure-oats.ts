// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import type { ScenarioWorld } from "./fixtures.js";
import { bearer, personOf } from "./food-meal-helpers.js";

export const OATS = "Oats";

const INGREDIENTS_PATH = "/api/food/ingredients";

export const ensureOats = async (world: ScenarioWorld): Promise<string> => {
  const person = personOf(world, "food");
  const listed = await world.api.get(`${INGREDIENTS_PATH}?q=${OATS}&limit=100`, {
    headers: bearer(person),
    failOnStatusCode: false,
  });
  const body = (await listed.json()) as { ingredients: { id: string; name: string }[] };
  const existing = body.ingredients.find((ingredient) => ingredient.name === OATS);
  if (existing !== undefined) {
    return existing.id;
  }
  const created = await world.api.post(INGREDIENTS_PATH, {
    headers: bearer(person),
    data: { name: OATS, categoryCode: "grains", unit: "g" },
    failOnStatusCode: false,
  });
  expect(created.status()).toBe(201);
  return ((await created.json()) as { id: string }).id;
};
