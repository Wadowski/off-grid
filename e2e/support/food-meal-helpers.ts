// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIResponse } from "@playwright/test";
import type { SignedInPerson } from "./factories/notifications.js";
import type { ScenarioWorld } from "./fixtures.js";

export const MEALS_PATH = "/api/food/meals";

export const bearer = (person: SignedInPerson): Record<string, string> => ({
  authorization: `Bearer ${person.session.accessToken}`,
});

export const personOf = (world: ScenarioWorld, key: "food" | "foodOther"): SignedInPerson => {
  const person = world.people?.[key];
  if (person === undefined) {
    throw new Error(`No signed-in person "${key}" is known in this scenario.`);
  }
  return person;
};

export const recordResponse = async (
  world: ScenarioWorld,
  response: APIResponse,
): Promise<void> => {
  world.response = {
    status: response.status(),
    body: await response.json().catch(() => undefined),
  };
};

export const knownMeal = (world: ScenarioWorld): { id: string; versionNumber: number } => {
  if (world.foodMeal === undefined) {
    throw new Error("No meal was created in this scenario.");
  }
  return world.foodMeal;
};
