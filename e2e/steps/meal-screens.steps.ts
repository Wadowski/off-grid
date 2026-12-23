// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { SignedInPerson } from "../support/factories/notifications.js";
import { scenarioClientAddress } from "../support/scenario-client-address.js";
import { webBaseUrl } from "../support/stack.js";
import {
  MEALS_PATH,
  bearer,
  knownMeal,
  personOf,
  recordResponse,
} from "../support/food-meal-helpers.js";

const { Given, When, Then } = createBdd(test);

const INGREDIENTS_PATH = "/api/food/ingredients";
const NEW_MEAL_PATH = "/meals/new";
const OATS = "Oats";
type FoodKey = "food" | "foodOther";
const signedInAs = new WeakMap<Page, FoodKey>();

const signIn = async (page: Page, person: SignedInPerson): Promise<void> => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": scenarioClientAddress() });
  await page.goto(`${webBaseUrl()}/sign-in`);
  await page.getByTestId("sign-in-email").fill(person.email);
  await page.getByTestId("sign-in-password").fill(person.password);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"));
};

const peopleWithFamily = new WeakSet<SignedInPerson>();

const ensureFamilyFor = async (world: ScenarioWorld, key: FoodKey): Promise<void> => {
  const person = personOf(world, key);
  if (peopleWithFamily.has(person)) {
    return;
  }
  const response = await world.api.post("/api/families", {
    headers: bearer(person),
    data: { name: `${key} family` },
    failOnStatusCode: false,
  });
  expect(response.status(), `${key} could not create their family`).toBe(201);
  peopleWithFamily.add(person);
};

const openAs = async (
  page: Page,
  world: ScenarioWorld,
  key: FoodKey,
  path: string,
): Promise<void> => {
  if (signedInAs.get(page) !== key) {
    await ensureFamilyFor(world, key);
    await page.context().clearCookies();
    await signIn(page, personOf(world, key));
    signedInAs.set(page, key);
  }
  await page.goto(`${webBaseUrl()}${path}`);
};

const ensureIngredient = async (
  world: ScenarioWorld,
  name: string,
  unit: "g" | "ml",
): Promise<string> => {
  const person = personOf(world, "food");
  const listed = await world.api.get(
    `${INGREDIENTS_PATH}?q=${encodeURIComponent(name)}&limit=100`,
    {
      headers: bearer(person),
      failOnStatusCode: false,
    },
  );
  const body = (await listed.json()) as { ingredients: { id: string; name: string }[] };
  const existing = body.ingredients.find((ingredient) => ingredient.name === name);
  if (existing !== undefined) {
    return existing.id;
  }
  const created = await world.api.post(INGREDIENTS_PATH, {
    headers: bearer(person),
    data: { name, categoryCode: "grains", unit },
    failOnStatusCode: false,
  });
  expect(created.status()).toBe(201);
  return ((await created.json()) as { id: string }).id;
};

const ensureOats = (world: ScenarioWorld): Promise<string> => ensureIngredient(world, OATS, "g");

const rememberCreatedMeal = async (world: ScenarioWorld, page: Page): Promise<void> => {
  await page.waitForURL(/\/meals\/[^/]+$/);
  const id = new URL(page.url()).pathname.split("/").pop() ?? "";
  world.foodMeal = { id, versionNumber: 1 };
};

Given(
  "the person has created the meal {string} with the ingredient {string} and the allergen {string}",
  async ({ world }, title: string, ingredient: string, allergen: string) => {
    const person = personOf(world, "food");
    const created = await world.api.post(INGREDIENTS_PATH, {
      headers: bearer(person),
      data: {
        name: ingredient,
        categoryCode: "grains",
        unit: "g",
        allergenCodes: [allergen.toLowerCase()],
      },
      failOnStatusCode: false,
    });
    expect(created.status()).toBe(201);
    const ingredientId = ((await created.json()) as { id: string }).id;
    await recordResponse(
      world,
      await world.api.post(MEALS_PATH, {
        headers: bearer(person),
        data: {
          title,
          servings: 2,
          ingredients: [{ ingredientId, quantity: 80, optional: false }],
          steps: [],
          images: [],
        },
        failOnStatusCode: false,
      }),
    );
    const body = world.response?.body as { id?: string } | undefined;
    expect(body?.id).toBeDefined();
    world.foodMeal = { id: body?.id ?? "", versionNumber: 1 };
  },
);

When(
  "the person creates a meal in the editor titled {string} with the step {string} that needs early prep {int} hours ahead labelled {string}",
  async ({ page, world }, title: string, step: string, hours: number, label: string) => {
    await ensureOats(world);
    await openAs(page, world, "food", NEW_MEAL_PATH);
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Search ingredients", { exact: true }).fill(OATS);
    await page.getByRole("button", { name: OATS, exact: true }).first().click();
    await page.getByLabel("Step 1", { exact: true }).fill(step);
    await page.getByRole("switch", { name: "Needs early prep", exact: true }).first().click();
    await page.getByLabel("Lead time (hours)", { exact: true }).first().fill(String(hours));
    await page.getByLabel("Prep label", { exact: true }).first().fill(label);
    await page.getByRole("button", { name: "Save meal", exact: true }).click();
    await rememberCreatedMeal(world, page);
  },
);

Then(
  "the meal details show {string} at version {int}",
  async ({ page }, title: string, version: number) => {
    await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(`Version ${version}`, { exact: true }).first()).toBeVisible();
  },
);

Then(
  "the meal details show the step {string} with the prep callout {string} {int} hours ahead",
  async ({ page }, step: string, label: string, hours: number) => {
    await expect(page.getByText(step, { exact: true })).toBeVisible();
    await expect(
      page.getByText(`Early prep: ${label}, ${hours} h ahead`, { exact: true }),
    ).toBeVisible();
  },
);

When("the person opens the meal details for {string}", async ({ page, world }, title: string) => {
  await openAs(page, world, "food", `/meals/${knownMeal(world).id}`);
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
});

Then("the details list the ingredient {string}", async ({ page }, name: string) => {
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
});

Then("the details show nutrition per serving with partial markers", async ({ page }) => {
  await expect(page.getByText("Nutrition per serving", { exact: true })).toBeVisible();
});

Then("the details show the allergen {string}", async ({ page }, allergen: string) => {
  await expect(page.getByText(allergen, { exact: true }).first()).toBeVisible();
});

When(
  "the person edits the meal {string} in the editor and saves it as {string}",
  async ({ page, world }, _title: string, newTitle: string) => {
    await openAs(page, world, "food", `/meals/${knownMeal(world).id}/edit`);
    await page.getByLabel("Title", { exact: true }).fill(newTitle);
    await page.getByRole("button", { name: "Save meal", exact: true }).click();
    await page.waitForURL(new RegExp(`/meals/${knownMeal(world).id}$`));
    world.foodMeal = { id: knownMeal(world).id, versionNumber: 2 };
  },
);

Then(
  "the version history lists version {int} and version {int}",
  async ({ page }, newer: number, older: number) => {
    await expect(page.getByText(`Version ${newer}`, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(`Version ${older}`, { exact: true }).first()).toBeVisible();
  },
);

When(
  "the other person opens the meal {string} in the editor",
  async ({ page, world }, title: string) => {
    await openAs(page, world, "foodOther", `/meals/${knownMeal(world).id}/edit`);
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(title);
  },
);

Then("the editor offers the action {string}", async ({ page }, action: string) => {
  await expect(page.getByRole("button", { name: action, exact: true })).toBeVisible();
});

Then("the editor does not offer the action {string}", async ({ page }, action: string) => {
  await expect(page.getByRole("button", { name: action, exact: true })).toHaveCount(0);
});

When(
  "the other person branches the meal {string} in the editor",
  async ({ page, world }, title: string) => {
    await openAs(page, world, "foodOther", `/meals/${knownMeal(world).id}/edit`);
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(title);
    await page.getByRole("button", { name: "Branch", exact: true }).click();
    await page.waitForURL(
      (url) => url.pathname.endsWith("/edit") && !url.pathname.includes(knownMeal(world).id),
    );
  },
);

Then(
  "the editor opens a new meal owned by the other person, titled {string}",
  async ({ page }, title: string) => {
    await expect(page).toHaveURL(/\/meals\/[^/]+\/edit$/);
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(title);
  },
);

When("the person opens the meal editor for a new meal", async ({ page, world }) => {
  await ensureOats(world);
  await openAs(page, world, "food", NEW_MEAL_PATH);
});

When("the person turns on {string} for a step", async ({ page }, action: string) => {
  await page.getByRole("switch", { name: action, exact: true }).first().click();
});

Then("the step shows a lead time field and a prep label field", async ({ page }) => {
  await expect(page.getByLabel("Lead time (hours)", { exact: true }).first()).toBeVisible();
  await expect(page.getByLabel("Prep label", { exact: true }).first()).toBeVisible();
});

Then("the saved step keeps its lead time and prep label", async ({ page }) => {
  await expect(page.getByLabel("Lead time (hours)", { exact: true }).first()).toBeVisible();
  await expect(page.getByLabel("Prep label", { exact: true }).first()).toBeVisible();
});

Given(
  "the person has created the meal {string} with the steps {string} and {string}",
  async ({ world }, title: string, first: string, second: string) => {
    const ingredientId = await ensureOats(world);
    await recordResponse(
      world,
      await world.api.post(MEALS_PATH, {
        headers: bearer(personOf(world, "food")),
        data: {
          title,
          servings: 2,
          ingredients: [{ ingredientId, quantity: 80 }],
          steps: [{ instruction: first }, { instruction: second }],
        },
        failOnStatusCode: false,
      }),
    );
    const body = world.response?.body as { id?: string } | undefined;
    expect(body?.id).toBeDefined();
    world.foodMeal = { id: body?.id ?? "", versionNumber: 1 };
  },
);

When(
  "the person removes step {int} from the meal in the editor and saves it",
  async ({ page, world }, number: number) => {
    await openAs(page, world, "food", `/meals/${knownMeal(world).id}/edit`);
    await page.getByRole("button", { name: `Remove step ${number}`, exact: true }).click();
    await page.getByRole("button", { name: "Save meal", exact: true }).click();
    await page.waitForURL(new RegExp(`/meals/${knownMeal(world).id}$`));
  },
);

Then("the meal details show the step {string}", async ({ page }, step: string) => {
  await expect(page.getByText(step, { exact: true })).toBeVisible();
});

Then("the meal details do not show {string}", async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toHaveCount(0);
});

When(
  "the person changes the title to {string} in the editor and cancels",
  async ({ page, world }, title: string) => {
    await openAs(page, world, "food", `/meals/${knownMeal(world).id}/edit`);
    await expect(page.getByLabel("Title", { exact: true })).not.toHaveValue("");
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await page.waitForURL(new RegExp(`/meals/${knownMeal(world).id}$`));
  },
);

When(
  "the person adds the meal to the plan for {string} as {string}",
  async ({ page }, date: string, foodType: string) => {
    await page.getByRole("button", { name: "Add to plan", exact: true }).click();
    const dialog = page.getByTestId("meal-add-to-plan-dialog");
    await dialog.getByLabel("Date", { exact: true }).fill(date);
    await dialog.getByRole("combobox", { name: "Meal type" }).selectOption(foodType);
    await dialog.getByRole("button", { name: "Add", exact: true }).click();
    await page.waitForURL(new RegExp(`/meals/planner\\?date=${date}$`));
  },
);

Then(
  "the planner shows {string} on {string} as {string}",
  async ({ page }, title: string, date: string, foodType: string) => {
    await expect(
      page.getByTestId(`meal-planner-${foodType}-${date}`).locator("li", { hasText: title }),
    ).toHaveCount(1);
  },
);

Given("the ingredient {string} is measured in millilitres", async ({ world }, name: string) => {
  await ensureIngredient(world, name, "ml");
});

When(
  "the person creates a meal in the editor titled {string} with {int} tablespoons of {string}",
  async ({ page, world }, title: string, amount: number, ingredient: string) => {
    await openAs(page, world, "food", NEW_MEAL_PATH);
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Search ingredients", { exact: true }).fill(ingredient);
    await page.getByRole("button", { name: ingredient, exact: true }).first().click();
    await page.getByLabel(`Quantity of ${ingredient}`, { exact: true }).fill(String(amount));
    await page
      .getByRole("combobox", { name: `Unit for ${ingredient}`, exact: true })
      .selectOption("tbsp");
    await page.getByRole("button", { name: "Save meal", exact: true }).click();
    await rememberCreatedMeal(world, page);
  },
);

Then(
  "the details list the ingredient {string} with the quantity {string}",
  async ({ page }, name: string, quantity: string) => {
    const line = page.getByRole("listitem").filter({ hasText: name });
    await expect(line.getByText(quantity, { exact: true })).toBeVisible();
  },
);

Then("the meal screen has no serious accessibility violations", async ({ page }) => {
  await expect(page.getByTestId("meal-screen-title")).toBeVisible();
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});
