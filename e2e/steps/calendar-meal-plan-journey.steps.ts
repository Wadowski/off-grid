// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { bearer, personOf, recordResponse } from "../support/food-meal-helpers.js";
import { waitForCalendar } from "../support/meal-plan-calendar.js";
import { createMealWithPrepStep } from "../support/meal-with-prep-step.js";

const { Given, When, Then } = createBdd(test);

const calendarPath = async (world: ScenarioWorld, name: string): Promise<string> =>
  `/api/calendars/${await waitForCalendar(world, name)}`;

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

When(
  "the person tries to rename the {string} calendar to {string}",
  async ({ world }, calendar: string, newName: string) => {
    await recordResponse(
      world,
      await world.api.patch(await calendarPath(world, calendar), {
        headers: bearer(personOf(world, "food")),
        data: { name: newName },
        failOnStatusCode: false,
      }),
    );
  },
);

When("the person tries to delete the {string} calendar", async ({ world }, calendar: string) => {
  await recordResponse(
    world,
    await world.api.delete(await calendarPath(world, calendar), {
      headers: bearer(personOf(world, "food")),
      failOnStatusCode: false,
    }),
  );
});

Then("the person still has the {string} calendar", async ({ world }, calendar: string) => {
  await waitForCalendar(world, calendar);
});
