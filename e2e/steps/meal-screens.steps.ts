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
const DESKTOP_VIEWPORT = { width: 1280, height: 900 };
const PHONE_VIEWPORT = { width: 390, height: 844 };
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
  const listed = await world.api.get(
    `${INGREDIENTS_PATH}?q=${encodeURIComponent(name)}&limit=100`,
    { headers: bearer(personOf(world, "food")), failOnStatusCode: false },
  );
  const body = (await listed.json()) as {
    ingredients: { id: string; name: string; unit: string }[];
  };
  const existing = body.ingredients.find((ingredient) => ingredient.name === name);
  if (existing !== undefined) {
    expect(existing.unit, `${name} is not measured in ${unit}`).toBe(unit);
    return existing.id;
  }
  return createIngredientThroughApi(world, { name, unit });
};

const ensureOats = (world: ScenarioWorld): Promise<string> => ensureIngredient(world, OATS, "g");

const createMealThroughApi = async (
  world: ScenarioWorld,
  meal: {
    title: string;
    ingredients: readonly { ingredientId: string; quantity: number }[];
    steps?: readonly { instruction: string }[];
  },
): Promise<void> => {
  await recordResponse(
    world,
    await world.api.post(MEALS_PATH, {
      headers: bearer(personOf(world, "food")),
      data: { servings: 2, ...meal },
      failOnStatusCode: false,
    }),
  );
  const body = world.response?.body as { id?: string } | undefined;
  expect(body?.id).toBeDefined();
  world.foodMeal = { id: body?.id ?? "", versionNumber: 1 };
};

const createIngredientThroughApi = async (
  world: ScenarioWorld,
  ingredient: Record<string, unknown>,
): Promise<string> => {
  const created = await world.api.post(INGREDIENTS_PATH, {
    headers: bearer(personOf(world, "food")),
    data: { categoryCode: "grains", unit: "g", ...ingredient },
    failOnStatusCode: false,
  });
  expect(created.status()).toBe(201);
  return ((await created.json()) as { id: string }).id;
};

const rememberCreatedMeal = async (world: ScenarioWorld, page: Page): Promise<void> => {
  await page.waitForURL(/\/meals\/(?!new$)[^/]+$/);
  const id = new URL(page.url()).pathname.split("/").pop() ?? "";
  world.foodMeal = { id, versionNumber: 1 };
};

Given(
  "the person has created the meal {string} with the ingredient {string} and the allergen {string}",
  async ({ world }, title: string, name: string, allergen: string) => {
    const ingredientId = await createIngredientThroughApi(world, {
      name,
      allergenCodes: [allergen.toLowerCase()],
    });
    await createMealThroughApi(world, { title, ingredients: [{ ingredientId, quantity: 80 }] });
  },
);

Given(
  "the person has created the vegan meal {string} with protein known only for {string}, which has the allergen {string}",
  async ({ world }, title: string, name: string, allergen: string) => {
    const withProtein = await createIngredientThroughApi(world, {
      name,
      allergenCodes: [allergen.toLowerCase()],
      dietTypeCodes: ["vegan"],
      nutrients: [{ code: "protein", amount: 10 }],
    });
    const withoutNutrients = await createIngredientThroughApi(world, {
      name: "Salt",
      dietTypeCodes: ["vegan"],
    });
    await createMealThroughApi(world, {
      title,
      ingredients: [
        { ingredientId: withProtein, quantity: 80 },
        { ingredientId: withoutNutrients, quantity: 1 },
      ],
      steps: [{ instruction: "Cook the oats" }],
    });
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

Then("the meal details list the ingredient {string}", async ({ page }, name: string) => {
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
});

Then(
  "the meal details show the nutrient {string} per serving marked as partial",
  async ({ page }, nutrient: string) => {
    await expect(page.getByText("Nutrition per serving", { exact: true })).toBeVisible();
    const tile = page.getByTestId(`meal-nutrient-${nutrient.toLowerCase()}`);
    await expect(tile.getByText(nutrient, { exact: true })).toBeVisible();
    await expect(tile.getByText("Partial", { exact: true })).toBeVisible();
  },
);

Then("the meal details show the allergen {string}", async ({ page }, allergen: string) => {
  await expect(page.getByText(allergen, { exact: true }).first()).toBeVisible();
});

Then("the meal details show the diet type {string}", async ({ page }, dietType: string) => {
  await expect(page.getByText(dietType, { exact: true })).toBeVisible();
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

Given(
  "the person has created the meal {string} with the steps {string} and {string}",
  async ({ world }, title: string, first: string, second: string) => {
    const ingredientId = await ensureOats(world);
    await createMealThroughApi(world, {
      title,
      ingredients: [{ ingredientId, quantity: 80 }],
      steps: [{ instruction: first }, { instruction: second }],
    });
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
  "the meal details list the ingredient {string} with the quantity {string}",
  async ({ page }, name: string, quantity: string) => {
    const line = page.getByRole("listitem").filter({ hasText: name });
    await expect(line.getByText(quantity, { exact: true })).toBeVisible();
  },
);

Then("the meal screen has no serious accessibility violations", async ({ page }) => {
  await expect(page.getByTestId("meal-screen-title")).toBeVisible();
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});

const openOnPhone = async (page: Page, world: ScenarioWorld, path: string): Promise<void> => {
  await openAs(page, world, "food", path);
  await page.setViewportSize(PHONE_VIEWPORT);
};

const cardBox = async (page: Page, card: "ingredients" | "steps" | "nutrition") => {
  const box = await page.getByTestId(`meal-${card}-card`).boundingBox();
  expect(box, `the ${card} card is not shown`).not.toBeNull();
  return box!;
};

When("the person opens the meal details on a phone", async ({ page, world }) => {
  await openOnPhone(page, world, `/meals/${knownMeal(world).id}`);
});

When("the person opens the meal details on a desktop", async ({ page, world }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await openAs(page, world, "food", `/meals/${knownMeal(world).id}`);
});

Then(
  "the meal details show nutrition first, then the ingredients and the steps",
  async ({ page }) => {
    await expect(page.getByTestId("phone-action-bar")).toBeVisible();
    const nutrition = await cardBox(page, "nutrition");
    const ingredients = await cardBox(page, "ingredients");
    const steps = await cardBox(page, "steps");
    expect(nutrition.y).toBeLessThan(ingredients.y);
    expect(ingredients.y).toBeLessThan(steps.y);
  },
);

Then(
  "the meal details show the ingredients, the steps and the nutrition side by side",
  async ({ page }) => {
    await expect(page.getByTestId("meal-nutrition-card")).toBeVisible();
    const ingredients = await cardBox(page, "ingredients");
    const steps = await cardBox(page, "steps");
    const nutrition = await cardBox(page, "nutrition");
    expect(ingredients.x + ingredients.width).toBeLessThanOrEqual(steps.x);
    expect(steps.x + steps.width).toBeLessThanOrEqual(nutrition.x);
    expect(Math.abs(ingredients.y - nutrition.y)).toBeLessThan(2);
  },
);

When("the person opens the meal in the editor", async ({ page, world }) => {
  await openAs(page, world, "food", `/meals/${knownMeal(world).id}/edit`);
  await expect(page.getByLabel("Title", { exact: true })).not.toHaveValue("");
});

When("the person opens the meal in the editor on a phone", async ({ page, world }) => {
  await openOnPhone(page, world, `/meals/${knownMeal(world).id}/edit`);
  await expect(page.getByLabel("Title", { exact: true })).not.toHaveValue("");
});

When("the person follows the back link {string}", async ({ page }, name: string) => {
  const link = page.getByTestId("meal-screen-back");
  await expect(link).toHaveAccessibleName(name);
  await link.click();
});

Then("the meal planner is open", async ({ page }) => {
  await expect(page).toHaveURL(/\/meals\/planner/);
});

Then("the meal details are open for {string}", async ({ page, world }, title: string) => {
  await expect(page).toHaveURL(new RegExp(`/meals/${knownMeal(world).id}$`));
  await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
});

When("the person opens the add to plan dialog", async ({ page }) => {
  await page.getByRole("button", { name: "Add to plan", exact: true }).click();
  await expect(page.getByTestId("meal-add-to-plan-dialog")).toBeVisible();
});
