// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  createDiscoveryIngredient,
  createDiscoveryMeal,
  discoveryMeal,
  mealCard,
  scenarioTag,
  searchDiscovery,
} from "../support/discovery-meals.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { MEALS_PATH, bearer, personOf } from "../support/food-meal-helpers.js";
import { openAs } from "../support/food-web-helpers.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const DISCOVERY_PATH = "/meals";
const PLANNER_PATH = "/meals/planner";
const MAX_TAB_PRESSES = 80;

const planDate = (daysAhead: number): string =>
  new Date(Date.now() + daysAhead * 86_400_000).toISOString().slice(0, 10);

const openScenarioMeals = async (page: Page, world: ScenarioWorld): Promise<void> => {
  await openAs(page, world, "food", DISCOVERY_PATH);
  await searchDiscovery(page, scenarioTag(world));
};

const applyInFilters = async (page: Page, code: string): Promise<void> => {
  await page.getByTestId("meal-filters-open").click();
  await page.getByTestId("meal-filters-dialog").getByTestId(`filter-chip-${code}`).click();
  await page.getByTestId("meal-filters-show").click();
};

const pressTabUntilFocused = async (page: Page, testId: string): Promise<void> => {
  const target = page.getByTestId(testId).first();
  for (let press = 0; press < MAX_TAB_PRESSES; press += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) {
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error(`The keyboard did not reach "${testId}".`);
};

Given("the other person has created the meal {string}", async ({ world }, title: string) => {
  await createDiscoveryMeal(world, title, {}, "foodOther");
});

Given("there is a meal {string} to find", async ({ world }, title: string) => {
  await createDiscoveryMeal(world, title);
});

Given("the meal {string} is a {string} meal", async ({ world }, title: string, type: string) => {
  await createDiscoveryMeal(world, title, { typeCodes: [type.toLowerCase()] });
});

Given(
  "every ingredient of the meal {string} is {string}",
  async ({ world }, title: string, diet: string) => {
    const ingredientId = await createDiscoveryIngredient(world, {
      dietTypeCodes: [diet.toLowerCase()],
    });
    await createDiscoveryMeal(world, title, { ingredients: [{ ingredientId, quantity: 50 }] });
  },
);

Given("the meal {string} has an ingredient that is not vegan", async ({ world }, title: string) => {
  const ingredientId = await createDiscoveryIngredient(world);
  await createDiscoveryMeal(world, title, { ingredients: [{ ingredientId, quantity: 50 }] });
});

Given(
  "the meal {string} has an ingredient with the allergen {string}",
  async ({ world }, title: string, allergen: string) => {
    const ingredientId = await createDiscoveryIngredient(world, {
      allergenCodes: [allergen.toLowerCase()],
    });
    await createDiscoveryMeal(world, title, { ingredients: [{ ingredientId, quantity: 50 }] });
  },
);

Given("the meal {string} has only gluten free ingredients", async ({ world }, title: string) => {
  const ingredientId = await createDiscoveryIngredient(world);
  await createDiscoveryMeal(world, title, { ingredients: [{ ingredientId, quantity: 50 }] });
});

Given(
  "the meal {string} takes {int} minutes to prepare",
  async ({ world }, title: string, minutes: number) => {
    await createDiscoveryMeal(world, title, { prepMinutes: minutes });
  },
);

When("the person searches meals for {string}", async ({ page, world }, text: string) => {
  await openAs(page, world, "food", DISCOVERY_PATH);
  await searchDiscovery(page, text);
});

When(
  "the person filters meals by the meal type {string}",
  async ({ page, world }, type: string) => {
    await openScenarioMeals(page, world);
    await page.getByTestId(`filter-chip-${type.toLowerCase()}`).click();
  },
);

When(
  "the person filters meals by the diet type {string}",
  async ({ page, world }, diet: string) => {
    await openScenarioMeals(page, world);
    await applyInFilters(page, diet.toLowerCase());
  },
);

When("the person hides meals with the allergen {string}", async ({ page, world }, name: string) => {
  await openScenarioMeals(page, world);
  await applyInFilters(page, name.toLowerCase());
});

When(
  "the person filters meals to a prep time of up to {int} minutes",
  async ({ page, world }, minutes: number) => {
    await openScenarioMeals(page, world);
    await applyInFilters(page, String(minutes));
  },
);

Then("the results say that no meal matches", async ({ page }) => {
  await expect(page.getByTestId("meal-discovery-no-match")).toBeVisible();
});

When("the person clears the filters", async ({ page, world }) => {
  await page.getByTestId("meal-discovery-clear").click();
  await searchDiscovery(page, scenarioTag(world));
});

Then("the results list the meal {string}", async ({ page, world }, title: string) => {
  await expect(mealCard(page, discoveryMeal(world, title).id)).toBeVisible();
});

Then("the results list only the meal {string}", async ({ page, world }, title: string) => {
  await expect(mealCard(page, discoveryMeal(world, title).id)).toBeVisible();
  await expect(page.getByTestId("meal-card")).toHaveCount(1);
});

When("the person opens meal discovery", async ({ page, world }) => {
  await openAs(page, world, "food", DISCOVERY_PATH);
});

Then(
  "the card of {string} shows its nutrition per serving",
  async ({ page, world }, title: string) => {
    const meal = discoveryMeal(world, title);
    await searchDiscovery(page, meal.title);
    const card = mealCard(page, meal.id);
    await expect(card.getByTestId("meal-card-energy")).toBeVisible();
    await expect(card.getByTestId("meal-card-protein")).toBeVisible();
    await expect(card.getByTestId("meal-card-carbohydrates")).toBeVisible();
    await expect(card.getByTestId("meal-card-fat")).toBeVisible();
  },
);

When("the person opens the card of {string}", async ({ page, world }, title: string) => {
  const meal = discoveryMeal(world, title);
  await searchDiscovery(page, meal.title);
  await mealCard(page, meal.id).getByRole("link", { name: meal.title }).click();
});

Then("the meal details of {string} open", async ({ page, world }, title: string) => {
  const meal = discoveryMeal(world, title);
  await expect(page).toHaveURL(new RegExp(`/meals/${meal.id}$`));
  await expect(page.getByText(meal.title, { exact: true }).first()).toBeVisible();
});

When(
  "the person adds the meal {string} to the plan for tomorrow",
  async ({ page, world }, title: string) => {
    const meal = discoveryMeal(world, title);
    await openAs(page, world, "food", DISCOVERY_PATH);
    await searchDiscovery(page, meal.title);
    await mealCard(page, meal.id).getByTestId("meal-card-add").click();
    await page.getByTestId(`filter-chip-${planDate(1)}`).click();
    await page.getByTestId("add-to-plan-save").click();
    await expect(page.getByText("Added to your plan.")).toBeVisible();
  },
);

When(
  "the person adds the meal {string} to the plan using only the keyboard",
  async ({ page, world }, title: string) => {
    const meal = discoveryMeal(world, title);
    await openAs(page, world, "food", DISCOVERY_PATH);
    await page.getByLabel("Search meals", { exact: true }).focus();
    await page.keyboard.type(meal.title);
    await expect(page.getByTestId("meal-card")).toHaveCount(1);
    await pressTabUntilFocused(page, "meal-card-add");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("add-to-plan-sheet")).toBeVisible();
    await pressTabUntilFocused(page, "add-to-plan-save");
    await page.keyboard.press("Enter");
    await expect(page.getByText("Added to your plan.")).toBeVisible();
  },
);

const expectPlanned = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  date: string,
): Promise<void> => {
  await page.goto(`${webBaseUrl()}${PLANNER_PATH}?date=${date}`);
  await expect(
    page
      .locator(`[data-testid="meal-planner-day-column"][data-date="${date}"]`)
      .locator("li", { hasText: discoveryMeal(world, title).title }),
  ).toHaveCount(1);
};

Then("the planner shows {string} tomorrow", async ({ page, world }, title: string) => {
  await expectPlanned(page, world, title, planDate(1));
});

Then("the planner shows {string} today", async ({ page, world }, title: string) => {
  await expectPlanned(page, world, title, planDate(0));
});

When("the person chooses to find meals from the planner", async ({ page, world }) => {
  await openAs(page, world, "food", PLANNER_PATH);
  await page.getByTestId("planner-find-meals").click();
});

Then("meal discovery opens", async ({ page }) => {
  await expect(page.getByTestId("meal-discovery-page")).toBeVisible();
});

const numberedTitles = (world: ScenarioWorld, count: number): string[] =>
  Array.from(
    { length: count },
    (_, index) => `Meal ${String(index + 1).padStart(2, "0")} ${scenarioTag(world)}`,
  );

Given("there are {int} meals to find", async ({ world }, count: number) => {
  const ingredientId = await createDiscoveryIngredient(world);
  const ingredients = [{ ingredientId, quantity: 50 }];
  for (let number = count; number > 0; number -= 1) {
    await createDiscoveryMeal(world, `Meal ${String(number).padStart(2, "0")}`, { ingredients });
  }
});

Given("there is an archived meal {string}", async ({ world }, title: string) => {
  const meal = await createDiscoveryMeal(world, title);
  const archived = await world.api.post(`${MEALS_PATH}/${meal.id}/archive`, {
    headers: bearer(personOf(world, "food")),
    failOnStatusCode: false,
  });
  expect(archived.ok()).toBe(true);
});

Given(
  "the meal {string} is a {string} meal that takes {int} minutes to prepare",
  async ({ world }, title: string, type: string, minutes: number) => {
    await createDiscoveryMeal(world, title, {
      typeCodes: [type.toLowerCase()],
      prepMinutes: minutes,
    });
  },
);

When(
  "the person filters meals by the meal type {string} and a prep time of up to {int} minutes",
  async ({ page, world }, type: string, minutes: number) => {
    await openScenarioMeals(page, world);
    await page.getByTestId(`filter-chip-${type.toLowerCase()}`).click();
    await applyInFilters(page, String(minutes));
  },
);

When("the person looks for those meals", async ({ page, world }) => {
  await openScenarioMeals(page, world);
});

Then(
  "the first {int} of the {int} meals are listed by title",
  async ({ page, world }, shown: number, total: number) => {
    await expect(page.getByTestId("meal-card-title")).toHaveText(
      numberedTitles(world, total).slice(0, shown),
    );
  },
);

When("the person loads more meals", async ({ page }) => {
  await page.getByTestId("meal-discovery-load-more").click();
});

Then("all {int} meals are listed by title", async ({ page, world }, total: number) => {
  await expect(page.getByTestId("meal-card-title")).toHaveText(numberedTitles(world, total));
});
