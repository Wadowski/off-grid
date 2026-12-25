// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { familyHeaders } from "../support/food-family-meal-plan-helpers.js";
import { bearer, MEALS_PATH, personOf } from "../support/food-meal-helpers.js";
import { PLANS_PATH } from "../support/food-meal-plan-helpers.js";
import { signIn } from "../support/food-web-helpers.js";
import { webBaseUrl } from "../support/stack.js";
import type { FoodMealListBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_VIEWPORT = { width: 1280, height: 900 };
const PHONE_VIEWPORT = { width: 390, height: 844 };

const openAt = async (
  page: Page,
  world: ScenarioWorld,
  path: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await signIn(page, personOf(world, "food"));
  await expect(page.getByTestId("shell-content-skeleton")).toHaveCount(0);
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${path}`);
};

const openNutrition = async (
  page: Page,
  world: ScenarioWorld,
  date: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await openAt(page, world, `/meals/planner/nutrition?date=${date}`, viewport);
  const report = page.getByTestId("nutrition-energy-total");
  await expect(report.or(page.getByTestId("nutrition-no-meals"))).toBeVisible();
};

Given(
  "the person has planned the family meal {string} for {string} as {string}",
  async ({ world }, title: string, date: string, foodType: string) => {
    const person = personOf(world, "food");
    const found = await world.api.get(`${MEALS_PATH}?q=${encodeURIComponent(title)}`, {
      headers: bearer(person),
    });
    const { meals } = (await found.json()) as FoodMealListBody;
    const response = await world.api.post(`${PLANS_PATH}/${date}/items`, {
      headers: familyHeaders(world, "food"),
      data: {
        mealId: meals.find((meal) => meal.currentVersion.title === title)?.id,
        foodType,
        scope: "family",
      },
    });
    expect(response.status()).toBe(201);
  },
);

When(
  "the person opens the nutrition of the week of {string} on a desktop",
  async ({ page, world }, date: string) => {
    await openNutrition(page, world, date, DESKTOP_VIEWPORT);
  },
);

When(
  "the person opens the nutrition of the week of {string} on a phone",
  async ({ page, world }, date: string) => {
    await openNutrition(page, world, date, PHONE_VIEWPORT);
  },
);

When(
  "the person opens the planner of the week of {string} on a desktop",
  async ({ page, world }, date: string) => {
    await openAt(page, world, `/meals/planner?date=${date}`, DESKTOP_VIEWPORT);
    await expect(page.getByTestId("meal-planner-week")).toBeVisible();
  },
);

When("the person switches to the nutrition view", async ({ page }) => {
  await page.getByTestId("segmented-option-nutrition").click();
});

When("the person chooses the other member", async ({ page, world }) => {
  const otherId = personOf(world, "foodOther").session.userId;
  await page.getByTestId(`nutrition-member-${otherId}`).click();
});

When("the person opens the day {string} from the chart", async ({ page }, date: string) => {
  await page.getByTestId(`day-bar-${date}`).click();
});

When("the person hides the micronutrients", async ({ page }) => {
  await page.getByTestId("nutrition-micros-toggle").click();
});

Then("the nutrition screen shows {string}", async ({ page }, energy: string) => {
  await expect(page.getByTestId("nutrition-energy-total")).toHaveText(energy);
});

Then(
  "the day lists the meal {string} with {string}",
  async ({ page }, title: string, energy: string) => {
    const meal = page.getByRole("listitem").filter({ hasText: title });
    await expect(meal).toContainText(energy);
  },
);

Then("the micronutrient table is not shown", async ({ page }) => {
  await expect(page.getByTestId("nutrition-micros")).toHaveCount(0);
});

Then(
  "the energy total is shown as partial because of {string}",
  async ({ page }, title: string) => {
    await expect(page.getByTestId("nutrition-energy-partial")).toBeVisible();
    await expect(page.getByTestId("nutrition-partial-banner")).toContainText(title);
  },
);
