// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { createFamilyAs } from "../support/factories/files.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { personOf, recordResponse } from "../support/food-meal-helpers.js";
import {
  askForNutrition,
  askForNutritionFromOwnFamily,
  energyOf,
} from "../support/food-nutrition-helpers.js";
import type { FoodKey, FoodNutritionBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const answers = new WeakMap<ScenarioWorld, Map<FoodKey, FoodNutritionBody>>();

const answerFor = (world: ScenarioWorld, key: FoodKey): FoodNutritionBody => {
  const answer = answers.get(world)?.get(key);
  if (answer === undefined) {
    throw new Error(`The nutrition of "${key}" was not opened in this scenario.`);
  }
  return answer;
};

const energyOn = (world: ScenarioWorld, key: FoodKey, date: string): number | undefined =>
  energyOf(answerFor(world, key).days.find((day) => day.date === date)?.nutrients ?? []);

When(
  "the person opens the nutrition of each member from {string} to {string}",
  async ({ world }, from: string, to: string) => {
    const opened = new Map<FoodKey, FoodNutritionBody>();
    for (const key of ["food", "foodOther"] as const) {
      const response = await askForNutrition(world, "food", key, from, to);
      expect(response.status()).toBe(200);
      opened.set(key, (await response.json()) as FoodNutritionBody);
    }
    answers.set(world, opened);
  },
);

When(
  "the other person opens the nutrition of the person from {string} to {string}",
  async ({ world }, from: string, to: string) => {
    await recordResponse(world, await askForNutrition(world, "foodOther", "food", from, to));
  },
);

Given("the other person has a family of their own", async ({ world }) => {
  const outsider = personOf(world, "foodOther").session;
  world.families.push(await createFamilyAs(world.api, outsider, "Other family"));
});

When(
  "the other person, from their own family, asks for the nutrition of the person from {string} to {string}",
  async ({ world }, from: string, to: string) => {
    await askForNutritionFromOwnFamily(world, "foodOther", "food", from, to);
  },
);

Then("the person has {float} kcal on {string}", ({ world }, kcal: number, date: string) => {
  expect(energyOn(world, "food", date)).toBeCloseTo(kcal, 4);
});

Then("the other person has {float} kcal on {string}", ({ world }, kcal: number, date: string) => {
  expect(energyOn(world, "foodOther", date)).toBeCloseTo(kcal, 4);
});

Then("the person has {float} kcal in total", ({ world }, kcal: number) => {
  expect(energyOf(answerFor(world, "food").totals)).toBeCloseTo(kcal, 4);
});

Then("the other person has {float} kcal in total", ({ world }, kcal: number) => {
  expect(energyOf(answerFor(world, "foodOther").totals)).toBeCloseTo(kcal, 4);
});

Then(
  "the other person averages {float} kcal over {int} days with meals",
  ({ world }, kcal: number, days: number) => {
    const answer = answerFor(world, "foodOther");
    expect(answer.daysWithMeals).toBe(days);
    expect((energyOf(answer.totals) ?? 0) / answer.daysWithMeals).toBeCloseTo(kcal, 4);
  },
);

Then(
  "the energy total of the person is partial because of {string}",
  ({ world }, title: string) => {
    const answer = answerFor(world, "food");
    expect(answer.totals.find((total) => total.code === "energy")?.partial).toBe(true);
    expect(answer.partialMeals.map((meal) => meal.title)).toEqual([title]);
  },
);

Then("the person has no meals", ({ world }) => {
  expect(answerFor(world, "food").mealCount).toBe(0);
});

Then("the answer has no meals", ({ world }) => {
  expect(world.response?.status).toBe(200);
  expect((world.response?.body as FoodNutritionBody).mealCount).toBe(0);
});
