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

When("the person goes to the next week of the nutrition", async ({ page }) => {
  await page.getByRole("button", { name: "Next week" }).click();
});

When("the person goes to the previous week of the nutrition", async ({ page }) => {
  await page.getByRole("button", { name: "Previous week" }).click();
});

When("the person goes to the next day of the nutrition", async ({ page }) => {
  await page.getByRole("button", { name: "Next day" }).click();
});

When("the person returns to today in the nutrition", async ({ page }) => {
  await page.getByTestId("nutrition-today").click();
});

When("the person switches to the day totals", async ({ page }) => {
  await page.getByTestId("segmented-option-day").click();
});

When("the person switches to the week totals", async ({ page }) => {
  await page.getByTestId("segmented-option-week").click();
});

Then("the nutrition of today is shown", async ({ page }) => {
  const today = new Date().toISOString().slice(0, 10);
  await expect(page).toHaveURL(new RegExp(`date=${today}`));
});

Then("the totals are those of {string}", async ({ page }, weekday: string) => {
  await expect(page.getByText(`${weekday} total`)).toBeVisible();
});

Then("the screen says no meals are planned", async ({ page }) => {
  await expect(page.getByTestId("nutrition-no-meals")).toContainText("No meals planned for");
});

Then("the micronutrient table is shown", async ({ page }) => {
  await expect(page.getByTestId("nutrition-micros")).toBeVisible();
});

Then("the allergens of the plan include {string}", async ({ page }, allergen: string) => {
  await expect(page.getByTestId("nutrition-allergens")).toContainText(allergen);
});

Then(
  "the diet type {string} fits {int} of {int} meals",
  async ({ page }, dietType: string, fitting: number, total: number) => {
    await expect(page.getByTestId("nutrition-diet-types")).toContainText(
      `${dietType}: ${fitting} of ${total} meals`,
    );
  },
);

Then("the partial banner does not name the meal {string}", async ({ page }, title: string) => {
  const banner = page.getByTestId("nutrition-partial-banner");
  await expect(banner).not.toContainText(title);
  await expect(banner).not.toContainText("more meal");
});

Then(
  "the energy total is shown as partial because of {string}",
  async ({ page }, title: string) => {
    await expect(page.getByTestId("nutrition-energy-partial")).toBeVisible();
    await expect(page.getByTestId("nutrition-partial-banner")).toContainText(title);
  },
);
