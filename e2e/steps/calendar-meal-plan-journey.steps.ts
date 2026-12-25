// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { createMealWithPrepStep } from "../support/meal-with-prep-step.js";

const { Given } = createBdd(test);

Given(
  "the person has created the meal {string} from their ingredients with the prep step {string} {int} hours ahead",
  async ({ world }, title: string, prepLabel: string, hours: number) => {
    const ingredientIds = world.foodIngredientIds ?? [];
    expect(ingredientIds).not.toEqual([]);
    await createMealWithPrepStep(world, {
      title,
      prepLabel,
      prepLeadTimeMinutes: hours * 60,
      ingredientIds,
    });
  },
);
