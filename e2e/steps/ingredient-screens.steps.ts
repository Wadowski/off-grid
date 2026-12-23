// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type APIRequestContext, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { SignedInPerson } from "../support/factories/notifications.js";
import type { IngredientKey, ListedIngredient, StoredIngredient } from "./types.js";
import { scenarioClientAddress } from "../support/scenario-client-address.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const INGREDIENTS_PATH = "/api/food/ingredients";
const CATEGORIES_PATH = "/api/food/ingredient-categories";
const LIST_ROUTE = "/meals/ingredients";
const NEW_ROUTE = "/meals/ingredients/new";
const INGREDIENT_ROW_PREFIX = "ingredient-row-";
const INGREDIENT_ROW_SELECTOR = '[data-testid^="ingredient-row-"]';
const BULK_INGREDIENT_COUNT = 26;
const CATEGORY_ADD_OPEN_TEST_ID = "category-add-open";
const NAME_INPUT_TEST_ID = "ingredient-name-input";
const NAME_INPUT_SELECTOR = "#ingredient-name-input";
const CATEGORY_SELECT_TEST_ID = "ingredient-category-select";
const CATEGORY_FILTER_TEST_ID = "ingredient-category-filter";
const CATEGORY_ADD_INPUT_TEST_ID = "category-add-input";
const CATEGORY_ADD_SUBMIT_TEST_ID = "category-add-submit";
const SEARCH_TEST_ID = "ingredient-search";
const LOAD_MORE_TEST_ID = "ingredient-load-more";
const SAVE_TEST_ID = "ingredient-save";
const FORM_STATUS_TEST_ID = "ingredient-form-status";
const MORE_NUTRIENTS_TEST_ID = "micronutrient-toggle";
const UNIT_SELECT_TEST_ID = "ingredient-unit-select";
const ARCHIVE_TEST_ID = "ingredient-archive";
const ARCHIVE_DIALOG_TEST_ID = "archive-ingredient-dialog";
const ARCHIVE_CONFIRM_TEST_ID = "archive-confirm";
const SUMMARY_TEST_ID = "ingredient-summary";
const EMPTY_NEW_TEST_ID = "ingredient-empty-new";
const NEW_TEST_ID = "ingredient-new";
const FEATURE_SCREENS = "Ingredient screens";
const EDIT_SCREEN = "ingredient-edit";
const CREATE_SCREEN = "ingredient-create";
const ARCHIVE_SCREEN = "ingredient-archive";
const SEARCH_ROUTE_PATTERN = /\/api\/food\/ingredients(\?.*)?$/;
const FORM_TEST_ID = "ingredient-form";
const LIST_TEST_ID = "ingredient-list";
const LIST_EMPTY_TEST_ID = "ingredient-list-empty";
const SAVE_FAILED_TEXT = "The ingredient could not be saved. Your changes are still here.";
const NAME_REQUIRED_TEXT = "Enter a name";
const CATEGORY_EXISTS_TEXT = "A category with this name already exists";
const VERSION_CONFLICT_TEXT = "This ingredient was changed by someone else. Reload and try again.";
const NO_MATCH_TEXT = "No ingredients match your search";
const FOOD_KEY = "food";
const OTHER_FOOD_KEY = "foodOther";

const signedInAsByPage = new WeakMap<Page, IngredientKey>();
const archivedByPage = new WeakMap<Page, { id: string; name: string }>();

const captureWhenTagged = async (
  page: Page,
  tags: readonly string[],
  screen: string,
): Promise<void> => {
  if (tags.includes(`@screen:${screen}`)) {
    await captureScreen(page, screen, FEATURE_SCREENS);
  }
};

const personFor = (world: ScenarioWorld, key: IngredientKey): SignedInPerson => {
  const person = world.people?.[key];
  if (person === undefined) {
    throw new Error(`No signed-in person "${key}" is known in this scenario.`);
  }
  return person;
};

const bearerOf = (person: SignedInPerson): Record<string, string> => ({
  authorization: `Bearer ${person.session.accessToken}`,
});

const personsWithFamily = new WeakSet<SignedInPerson>();

const ensureFamilyFor = async (world: ScenarioWorld, key: IngredientKey): Promise<void> => {
  const person = personFor(world, key);
  if (personsWithFamily.has(person)) {
    return;
  }
  const response = await world.api.post("/api/families", {
    headers: bearerOf(person),
    data: { name: `${key} family` },
    failOnStatusCode: false,
  });
  expect(response.status(), `${key} could not create their family`).toBe(201);
  personsWithFamily.add(person);
};

const signInForScenario = async (page: Page, person: SignedInPerson): Promise<void> => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": scenarioClientAddress() });
  await page.goto(`${webBaseUrl()}/sign-in`);
  await page.getByTestId("sign-in-email").fill(person.email);
  await page.getByTestId("sign-in-password").fill(person.password);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"));
  await expect(page.getByTestId("shell-content-skeleton")).toHaveCount(0);
};

const ensureSignedInAs = async (
  page: Page,
  world: ScenarioWorld,
  key: IngredientKey,
): Promise<void> => {
  if (signedInAsByPage.get(page) === key) {
    return;
  }
  await ensureFamilyFor(world, key);
  const person = personFor(world, key);
  await page.context().clearCookies();
  await signInForScenario(page, person);
  signedInAsByPage.set(page, key);
};

const createIngredientAs = async (
  api: APIRequestContext,
  person: SignedInPerson,
  draft: { name: string; categoryCode: string; unit: string },
): Promise<void> => {
  const response = await api.post(INGREDIENTS_PATH, {
    headers: bearerOf(person),
    data: draft,
    failOnStatusCode: false,
  });
  expect(response.status(), `could not create the ingredient ${draft.name}`).toBe(201);
};

const listIngredientsNamedAs = async (
  world: ScenarioWorld,
  query: string,
): Promise<ListedIngredient[]> => {
  const person = personFor(world, FOOD_KEY);
  const response = await world.api.get(
    `${INGREDIENTS_PATH}?q=${encodeURIComponent(query)}&limit=100`,
    { headers: bearerOf(person), failOnStatusCode: false },
  );
  expect(response.status()).toBe(200);
  const body = (await response.json()) as { ingredients: ListedIngredient[] };
  return body.ingredients.filter((ingredient) => ingredient.createdBy === person.userId);
};

const ownIngredientIdNamed = async (world: ScenarioWorld, name: string): Promise<string> => {
  let foundId: string | undefined;
  await expect
    .poll(async () => {
      foundId = (await listIngredientsNamedAs(world, name)).find(
        (ingredient) => ingredient.name === name,
      )?.id;
      return foundId;
    })
    .not.toBeUndefined();
  return foundId as string;
};

const storedIngredientNamed = async (
  world: ScenarioWorld,
  name: string,
): Promise<StoredIngredient> => {
  const id = await ownIngredientIdNamed(world, name);
  const response = await world.api.get(`${INGREDIENTS_PATH}/${id}`, {
    headers: bearerOf(personFor(world, FOOD_KEY)),
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
  return (await response.json()) as StoredIngredient;
};

const ingredientRow = (page: Page, id: string): Locator =>
  page.getByTestId(`${INGREDIENT_ROW_PREFIX}${id}`);

const openIngredientList = async (page: Page, world: ScenarioWorld, key: IngredientKey) => {
  await ensureSignedInAs(page, world, key);
  await page.goto(`${webBaseUrl()}${LIST_ROUTE}`);
  const rendered = await page
    .getByTestId(LIST_TEST_ID)
    .or(page.getByTestId(LIST_EMPTY_TEST_ID))
    .waitFor({ state: "visible", timeout: 30_000 })
    .then(
      () => true,
      async () => {
        console.log(`INGREDIENT LIST DID NOT RENDER at ${page.url()}`);
        console.log(await page.locator("body").innerText());
        return false;
      },
    );
  expect(rendered, "the ingredient list did not render").toBe(true);
};

const openNewIngredientForm = async (page: Page, world: ScenarioWorld) => {
  await ensureSignedInAs(page, world, FOOD_KEY);
  await page.goto(`${webBaseUrl()}${NEW_ROUTE}`);
  await expect(page.getByTestId(FORM_TEST_ID)).toBeVisible();
};

const openListSearchingFor = async (page: Page, name: string): Promise<void> => {
  await page.goto(`${webBaseUrl()}${LIST_ROUTE}`);
  await page.getByTestId(SEARCH_TEST_ID).fill(name);
};

const revealRow = async (page: Page, id: string): Promise<Locator> => {
  const row = ingredientRow(page, id);
  await expect
    .poll(
      async () => {
        if (await row.isVisible()) {
          return true;
        }
        const more = page.getByTestId(LOAD_MORE_TEST_ID);
        if (await more.isVisible()) {
          await more.click();
        }
        return row.isVisible();
      },
      { timeout: 30_000 },
    )
    .toBe(true);
  return row;
};

const openOwnIngredientFromList = async (page: Page, world: ScenarioWorld, name: string) => {
  const id = await ownIngredientIdNamed(world, name);
  await openListSearchingFor(page, name);
  await (await revealRow(page, id)).click();
  await expect(page.getByTestId(NAME_INPUT_TEST_ID)).toHaveValue(name);
};

const createOwnIngredients = async (
  world: ScenarioWorld,
  drafts: { name: string; categoryCode: string }[],
): Promise<void> => {
  for (const draft of drafts) {
    await createIngredientAs(world.api, personFor(world, FOOD_KEY), { ...draft, unit: "g" });
  }
};

Given(
  "ingredients {string} and {string} exist",
  async ({ world }, first: string, second: string) => {
    await createOwnIngredients(world, [
      { name: first, categoryCode: "grains" },
      { name: second, categoryCode: "grains" },
    ]);
  },
);

Given(
  "ingredients {string}, {string} and {string} exist",
  async ({ world }, first: string, second: string, third: string) => {
    await createOwnIngredients(world, [
      { name: first, categoryCode: "grains" },
      { name: second, categoryCode: "grains" },
      { name: third, categoryCode: "grains" },
    ]);
  },
);

Given(
  "ingredients {string} in the category {string} and {string} in the category {string} exist",
  async (
    { world },
    first: string,
    firstCategory: string,
    second: string,
    secondCategory: string,
  ) => {
    await createOwnIngredients(world, [
      { name: first, categoryCode: firstCategory },
      { name: second, categoryCode: secondCategory },
    ]);
  },
);

Given("more ingredients than fit on one page exist", async ({ world }) => {
  const names = Array.from(
    { length: BULK_INGREDIENT_COUNT },
    (_, index) => `Bulk ${String(index + 1).padStart(2, "0")}`,
  );
  await createOwnIngredients(
    world,
    names.map((name) => ({ name, categoryCode: "grains" })),
  );
});

Given("the category {string} exists", async ({ world }, name: string) => {
  const response = await world.api.get(CATEGORIES_PATH, {
    headers: { ...bearerOf(personFor(world, FOOD_KEY)), "accept-language": "en" },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
  const body = (await response.json()) as { categories: { name: string }[] };
  expect(body.categories.map((category) => category.name)).toContain(name);
});

When("the person opens the ingredient list", async ({ page, world }) => {
  await openIngredientList(page, world, FOOD_KEY);
});

When(
  "the other person opens the ingredient {string} from the list",
  async ({ page, world }, name: string) => {
    await ensureSignedInAs(page, world, OTHER_FOOD_KEY);
    const id = await ownIngredientIdNamed(world, name);
    await openListSearchingFor(page, name);
    await (await revealRow(page, id)).click();
  },
);

When(
  "the person opens the ingredient {string} from the list",
  async ({ page, world }, name: string) => {
    await ensureSignedInAs(page, world, FOOD_KEY);
    await openOwnIngredientFromList(page, world, name);
  },
);

When("the person searches for {string}", async ({ page }, text: string) => {
  await page.getByTestId(SEARCH_TEST_ID).fill(text);
});

When("the person filters the list by the category {string}", async ({ page }, category: string) => {
  await page
    .getByTestId(CATEGORY_FILTER_TEST_ID)
    .getByRole("button", { name: category, exact: true })
    .click();
});

When("the person loads more ingredients", async ({ page }) => {
  await page.getByTestId(LOAD_MORE_TEST_ID).click();
});

When("the person opens the new ingredient form", async ({ page, world }) => {
  await openNewIngredientForm(page, world);
});

When("the person enters the name {string}", async ({ page }, name: string) => {
  await page.getByTestId(NAME_INPUT_TEST_ID).fill(name);
});

When("the person chooses the category {string}", async ({ page }, category: string) => {
  await page.getByTestId(CATEGORY_SELECT_TEST_ID).selectOption({ label: category });
});

When("the person adds the category {string}", async ({ page }, name: string) => {
  await page.getByTestId(CATEGORY_ADD_OPEN_TEST_ID).click();
  await page.getByTestId(CATEGORY_ADD_INPUT_TEST_ID).fill(name);
  await page.getByTestId(CATEGORY_ADD_SUBMIT_TEST_ID).click();
});

When("the person chooses the unit {string}", async ({ page }, unitLabel: string) => {
  await page.getByTestId(UNIT_SELECT_TEST_ID).selectOption({ label: unitLabel });
});

When(
  "the person enters the {word} {string} {word}",
  async ({ page }, code: string, amount: string, unit: string) => {
    await page.getByTestId(`nutrient-${code}`).fill(amount);
    await page.getByTestId(`nutrient-${code}-unit`).selectOption({ label: unit });
  },
);

When("the person opens the more nutrients section", async ({ page }) => {
  await page.getByTestId(MORE_NUTRIENTS_TEST_ID).click();
});

When("the person selects the allergen {string}", async ({ page }, allergen: string) => {
  await page.getByRole("button", { name: allergen, exact: true }).click();
});

When("the person selects the diet type {string}", async ({ page }, dietType: string) => {
  await page.getByRole("button", { name: dietType, exact: true }).click();
});

When("the person saves the ingredient", async ({ page, $tags }) => {
  await captureWhenTagged(page, $tags, CREATE_SCREEN);
  await page.getByTestId(SAVE_TEST_ID).click();
});

When("the server refuses to save the ingredient", async ({ page }) => {
  await page.route("**/api/food/ingredients", (route) => {
    if (route.request().method() !== "POST") {
      return route.continue();
    }
    return route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ code: "INTERNAL", message: "The server refused the request." }),
    });
  });
});

When("the ingredient is changed by another request", async ({ world }) => {
  const id = await ownIngredientIdNamed(world, "Oats");
  const person = personFor(world, FOOD_KEY);
  const current = await world.api.get(`${INGREDIENTS_PATH}/${id}`, {
    headers: bearerOf(person),
    failOnStatusCode: false,
  });
  const { version } = (await current.json()) as { version: number };
  const response = await world.api.patch(`${INGREDIENTS_PATH}/${id}`, {
    headers: bearerOf(person),
    data: { version, name: "Oats changed elsewhere", nutrients: [{ code: "protein", amount: 1 }] },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
});

When("the person renames the ingredient to {string}", async ({ page, $tags }, name: string) => {
  await captureWhenTagged(page, $tags, EDIT_SCREEN);
  await page.getByTestId(NAME_INPUT_TEST_ID).fill(name);
});

Given("no ingredients exist yet", async ({ page }) => {
  await page.route(SEARCH_ROUTE_PATTERN, (route) => {
    if (route.request().method() !== "GET") {
      return route.continue();
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ingredients: [], nextCursor: null }),
    });
  });
});

Given(
  "the person has created the ingredient {string} with macros, the allergen {string} and the diet type {string}",
  async ({ world }, name: string, allergen: string, dietType: string) => {
    const response = await world.api.post(INGREDIENTS_PATH, {
      headers: bearerOf(personFor(world, FOOD_KEY)),
      data: {
        name,
        categoryCode: "grains",
        unit: "g",
        nutrients: [
          { code: "energy", amount: 280 },
          { code: "protein", amount: 22 },
          { code: "carbohydrates", amount: 2 },
          { code: "fat", amount: 21 },
        ],
        allergenCodes: [allergen],
        dietTypeCodes: [dietType],
      },
      failOnStatusCode: false,
    });
    expect(response.status(), `could not create the ingredient ${name}`).toBe(201);
  },
);

When("the person archives the ingredient from its page", async ({ page, $tags }) => {
  archivedByPage.set(page, {
    id: new URL(page.url()).pathname.split("/").at(-1) ?? "",
    name: await page.getByTestId(NAME_INPUT_TEST_ID).inputValue(),
  });
  await page.getByTestId(ARCHIVE_TEST_ID).click();
  await expect(page.getByTestId(ARCHIVE_DIALOG_TEST_ID)).toBeVisible();
  await captureWhenTagged(page, $tags, ARCHIVE_SCREEN);
  await page.getByTestId(ARCHIVE_CONFIRM_TEST_ID).click();
});

Then("the ingredient list no longer shows the archived ingredient", async ({ page }) => {
  const archived = archivedByPage.get(page);
  if (archived === undefined) {
    throw new Error("no ingredient was archived in this scenario");
  }
  const searched = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return SEARCH_ROUTE_PATTERN.test(response.url()) && url.search.includes(archived.name);
  });
  await page.getByTestId(SEARCH_TEST_ID).fill(archived.name);
  await searched;
  await expect(
    page.getByTestId(LIST_TEST_ID).or(page.getByTestId(LIST_EMPTY_TEST_ID)),
  ).toBeVisible();
  await expect(ingredientRow(page, archived.id)).toHaveCount(0);
});

Then("the list says there are no ingredients yet", async ({ page }) => {
  await expect(page.getByTestId(LIST_EMPTY_TEST_ID)).toBeVisible();
  await expect(page.getByTestId(EMPTY_NEW_TEST_ID)).toBeVisible();
  await expect(page.getByTestId(SEARCH_TEST_ID)).toHaveCount(0);
  await expect(page.getByTestId(CATEGORY_FILTER_TEST_ID)).toHaveCount(0);
  await expect(page.getByTestId(NEW_TEST_ID)).toHaveCount(0);
});

Then(
  "the list shows {int} kcal, {int} g protein, {int} g carbohydrates, {int} g fat and the allergen {string} for {string}",
  async (
    { page, world },
    energy: number,
    protein: number,
    carbohydrates: number,
    fat: number,
    allergen: string,
    name: string,
  ) => {
    const id = await ownIngredientIdNamed(world, name);
    await openListSearchingFor(page, name);
    const cells = (await revealRow(page, id)).getByRole("cell");
    await expect(cells).toContainText([
      String(energy),
      `${protein} g`,
      `${carbohydrates} g`,
      `${fat} g`,
      allergen,
    ]);
  },
);

Then(
  "the ingredient page shows its category, unit, macros, allergens and diet types",
  async ({ page }) => {
    const summary = page.getByTestId(SUMMARY_TEST_ID);
    for (const text of [
      "Grains",
      "Weight (g)",
      "280 kcal",
      "22 g",
      "2 g",
      "21 g",
      "Milk",
      "Vegetarian",
    ]) {
      await expect(summary.getByText(text, { exact: true })).toBeVisible();
    }
  },
);

Then("the save button is in view at the top of the page", async ({ page }) => {
  await page.evaluate("window.scrollTo(0, 0)");
  await expect(page.getByTestId(SAVE_TEST_ID)).toBeInViewport();
});

Then("archiving asks for confirmation", async ({ page }) => {
  await page.getByTestId(ARCHIVE_TEST_ID).click();
  await expect(page.getByTestId(ARCHIVE_DIALOG_TEST_ID)).toBeVisible();
});

Then(
  "the list shows {string}, {string} and {string} in that order",
  async ({ page, world }, first: string, second: string, third: string) => {
    await expect(page.getByTestId(LIST_TEST_ID)).toBeVisible();
    const expectedIds = [
      await ownIngredientIdNamed(world, first),
      await ownIngredientIdNamed(world, second),
      await ownIngredientIdNamed(world, third),
    ];
    const rowIds = await page
      .locator(INGREDIENT_ROW_SELECTOR)
      .evaluateAll((rows) => rows.map((row) => row.getAttribute("data-testid") ?? ""));
    const shownIds = rowIds
      .map((testId) => testId.slice(INGREDIENT_ROW_PREFIX.length))
      .filter((id) => expectedIds.includes(id));
    const expectedShown = expectedIds.filter((id) => shownIds.includes(id));
    expect(shownIds).toEqual(expectedShown);
  },
);

Then("the list shows {string}", async ({ page, world }, name: string) => {
  const id = await ownIngredientIdNamed(world, name);
  await openListSearchingFor(page, name);
  await revealRow(page, id);
});

Then("the list does not show {string}", async ({ page, world }, name: string) => {
  await expect(page.getByTestId(LIST_TEST_ID)).toBeVisible();
  await expect(ingredientRow(page, await ownIngredientIdNamed(world, name))).toHaveCount(0);
});

Then("the list says no ingredients match the search", async ({ page }) => {
  await expect(page.getByText(NO_MATCH_TEXT, { exact: true })).toBeVisible();
});

Then("the list shows the ingredients from the next page", async ({ page, world }) => {
  const lastName = `Bulk ${String(BULK_INGREDIENT_COUNT).padStart(2, "0")}`;
  await expect(ingredientRow(page, await ownIngredientIdNamed(world, lastName))).toBeVisible();
});

Then(
  "the ingredient list shows {string} in the category {string}",
  async ({ page, world }, name: string, category: string) => {
    const id = await ownIngredientIdNamed(world, name);
    await openListSearchingFor(page, name);
    await expect(await revealRow(page, id)).toContainText(category);
  },
);

Then("the ingredient list shows {string}", async ({ page, world }, name: string) => {
  const id = await ownIngredientIdNamed(world, name);
  await openListSearchingFor(page, name);
  await expect(ingredientRow(page, id)).toBeVisible();
});

Then(
  "the ingredient {string} has {word} {float}",
  async ({ world }, name: string, code: string, amount: number) => {
    const ingredient = await storedIngredientNamed(world, name);
    const nutrient = ingredient.nutrients.find((entry) => entry.code === code);
    expect(nutrient?.amount).toBeCloseTo(amount, 2);
  },
);

Then(
  "the ingredient {string} lists the allergen {string} and the diet type {string}",
  async ({ world }, name: string, allergen: string, dietType: string) => {
    const ingredient = await storedIngredientNamed(world, name);
    expect(ingredient.allergenCodes).toContain(allergen.toLowerCase());
    expect(ingredient.dietTypeCodes).toContain(dietType.toLowerCase());
  },
);

Then("the form says to enter a name", async ({ page }) => {
  await expect(page.getByText(NAME_REQUIRED_TEXT, { exact: true })).toBeVisible();
});

Then("the name field has focus", async ({ page }) => {
  await expect(page.locator(NAME_INPUT_SELECTOR)).toBeFocused();
});

Then("the name field still shows {string}", async ({ page }, name: string) => {
  await expect(page.getByTestId(NAME_INPUT_TEST_ID)).toHaveValue(name);
});

Then("the form shows a save error", async ({ page }) => {
  await expect(page.getByTestId(FORM_STATUS_TEST_ID)).toContainText(SAVE_FAILED_TEXT);
});

Then("the form says a category with this name already exists", async ({ page }) => {
  await expect(page.getByText(CATEGORY_EXISTS_TEXT, { exact: true })).toBeVisible();
});

Then("the form says the ingredient was changed by someone else", async ({ page }) => {
  const shown = await expect(page.getByTestId(FORM_STATUS_TEST_ID))
    .toContainText(VERSION_CONFLICT_TEXT, { timeout: 10_000 })
    .then(
      () => true,
      () => false,
    );
  if (!shown) {
    console.log(`CONFLICT MESSAGE NOT SHOWN at ${page.url()}`);
    console.log(await page.locator("body").innerText());
  }
  expect(shown, "the version conflict message was not shown").toBe(true);
});

Then("the ingredient page has no edit or archive actions", async ({ page }) => {
  await expect(page.getByTestId(SAVE_TEST_ID)).toHaveCount(0);
  await expect(page.getByTestId(ARCHIVE_TEST_ID)).toHaveCount(0);
});

Then("the form shows the name field and the save button", async ({ page }) => {
  await expect(page.getByTestId(NAME_INPUT_TEST_ID)).toBeVisible();
  await expect(page.getByTestId(SAVE_TEST_ID)).toBeVisible();
});

Then("the page has no blocking accessibility violations", async ({ page }) => {
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});

Then(
  "the phone list shows {int} kcal per {int} g and the allergen {string} for {string}",
  async ({ page, world }, energy: number, basis: number, allergen: string, name: string) => {
    const id = await ownIngredientIdNamed(world, name);
    await openListSearchingFor(page, name);
    const row = await revealRow(page, id);
    await expect(row).toContainText(`${energy} kcal per ${basis} g`);
    await expect(row).toContainText(allergen);
  },
);
