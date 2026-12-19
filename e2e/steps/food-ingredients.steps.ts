// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type APIResponse } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { SignedInPerson } from "../support/factories/notifications.js";
import type { FoodIngredientBody, FoodIngredientDraft } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const INGREDIENTS_PATH = "/api/food/ingredients";

const bearer = (person: SignedInPerson): Record<string, string> => ({
  authorization: `Bearer ${person.session.accessToken}`,
});

const personOf = (world: ScenarioWorld, key: "food" | "foodOther"): SignedInPerson => {
  const person = world.people?.[key];
  if (person === undefined) {
    throw new Error(`No signed-in person "${key}" is known in this scenario.`);
  }
  return person;
};

const recordResponse = async (world: ScenarioWorld, response: APIResponse): Promise<void> => {
  world.response = {
    status: response.status(),
    body: await response.json().catch(() => undefined),
  };
};

const rememberIngredient = (world: ScenarioWorld): void => {
  const body = world.response?.body as FoodIngredientBody | undefined;
  if (body?.id !== undefined) {
    world.foodIngredient = { id: body.id, version: body.version };
    world.foodIngredientIds = [...new Set([...(world.foodIngredientIds ?? []), body.id])];
  }
};

const knownIngredient = (world: ScenarioWorld): { id: string; version: number } => {
  if (world.foodIngredient === undefined) {
    throw new Error("No ingredient was created in this scenario.");
  }
  return world.foodIngredient;
};

const createIngredient = async (
  world: ScenarioWorld,
  person: SignedInPerson,
  draft: FoodIngredientDraft,
): Promise<void> => {
  await recordResponse(
    world,
    await world.api.post(INGREDIENTS_PATH, {
      headers: bearer(person),
      data: draft,
      failOnStatusCode: false,
    }),
  );
  rememberIngredient(world);
};

const changeIngredient = async (
  world: ScenarioWorld,
  person: SignedInPerson,
  version: number,
  name: string,
  protein: number,
): Promise<void> => {
  await recordResponse(
    world,
    await world.api.patch(`${INGREDIENTS_PATH}/${knownIngredient(world).id}`, {
      headers: bearer(person),
      data: { version, name, nutrients: [{ code: "protein", amount: protein }] },
      failOnStatusCode: false,
    }),
  );
  rememberIngredient(world);
};

const searchIngredients = async (
  world: ScenarioWorld,
  query: string,
  language = "en",
): Promise<string[]> => {
  const response = await world.api.get(`${INGREDIENTS_PATH}?${query}`, {
    headers: { ...bearer(personOf(world, "food")), "accept-language": language },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
  const body = (await response.json()) as { ingredients: { id: string; name: string }[] };
  // Ingredients are shared across the server, so other scenarios' ingredients also match.
  // Keep only the ones this scenario created.
  const ownIds = new Set(world.foodIngredientIds ?? []);
  return body.ingredients
    .filter((ingredient) => ownIds.has(ingredient.id))
    .map((ingredient) => ingredient.name);
};

const createdBy = async (
  world: ScenarioWorld,
  draft: Partial<FoodIngredientDraft> & { name: string },
) =>
  createIngredient(world, personOf(world, "food"), {
    categoryCode: "grains",
    unit: "g",
    ...draft,
  });

When(
  "the person creates the ingredient {string} in the category {string} measured in {string} with protein {float}",
  async ({ world }, name: string, categoryCode: string, unit: string, protein: number) => {
    await createIngredient(world, personOf(world, "food"), {
      name,
      categoryCode,
      unit,
      nutrients: [{ code: "protein", amount: protein }],
    });
  },
);

When(
  "the person creates the ingredient {string} in the category {string} measured in {string} with fat {float}",
  async ({ world }, name: string, categoryCode: string, unit: string, fat: number) => {
    await createIngredient(world, personOf(world, "food"), {
      name,
      categoryCode,
      unit,
      nutrients: [{ code: "fat", amount: fat }],
    });
  },
);

When("a request without a session creates an ingredient", async ({ world }) => {
  await recordResponse(
    world,
    await world.api.post(INGREDIENTS_PATH, {
      data: { name: "Oats", categoryCode: "grains", unit: "g" },
      failOnStatusCode: false,
    }),
  );
});

Given("the person has created the ingredient {string}", async ({ world }, name: string) => {
  await createdBy(world, { name });
});

Given(
  "the person has created the ingredient {string} in the category {string}",
  async ({ world }, name: string, categoryCode: string) => {
    await createdBy(world, { name, categoryCode });
  },
);

Given(
  "the person has created the ingredient {string} with the allergen {string}",
  async ({ world }, name: string, allergen: string) => {
    await createdBy(world, { name, allergenCodes: [allergen] });
  },
);

Given(
  "the person has created the ingredient {string} for the diet type {string}",
  async ({ world }, name: string, dietType: string) => {
    await createdBy(world, { name, dietTypeCodes: [dietType] });
  },
);

Given(
  "the person has created the ingredient {string} named {string} in Polish",
  async ({ world }, name: string, polishName: string) => {
    await createdBy(world, { name, translations: { pl: polishName } });
  },
);

Given(
  "the person has renamed the ingredient to {string} with protein {float}",
  async ({ world }, name: string, protein: number) => {
    await changeIngredient(
      world,
      personOf(world, "food"),
      knownIngredient(world).version,
      name,
      protein,
    );
  },
);

When("the other person opens the ingredient", async ({ world }) => {
  await recordResponse(
    world,
    await world.api.get(`${INGREDIENTS_PATH}/${knownIngredient(world).id}`, {
      headers: bearer(personOf(world, "foodOther")),
      failOnStatusCode: false,
    }),
  );
});

When(
  "the person renames the ingredient to {string} with protein {float}",
  async ({ world }, name: string, protein: number) => {
    await changeIngredient(
      world,
      personOf(world, "food"),
      knownIngredient(world).version,
      name,
      protein,
    );
  },
);

When(
  "the person renames the ingredient to {string} using the first version",
  async ({ world }, name: string) => {
    await changeIngredient(world, personOf(world, "food"), 1, name, 1);
  },
);

When(
  "the other person renames the ingredient to {string} with protein {float}",
  async ({ world }, name: string, protein: number) => {
    await changeIngredient(
      world,
      personOf(world, "foodOther"),
      knownIngredient(world).version,
      name,
      protein,
    );
  },
);

When("the person archives the ingredient", async ({ world }) => {
  await recordResponse(
    world,
    await world.api.post(`${INGREDIENTS_PATH}/${knownIngredient(world).id}/archive`, {
      headers: bearer(personOf(world, "food")),
      failOnStatusCode: false,
    }),
  );
});

When("the other person archives the ingredient", async ({ world }) => {
  await recordResponse(
    world,
    await world.api.post(`${INGREDIENTS_PATH}/${knownIngredient(world).id}/archive`, {
      headers: bearer(personOf(world, "foodOther")),
      failOnStatusCode: false,
    }),
  );
});

Then("the ingredient is created as version 1 by the person", ({ world }) => {
  expect(world.response?.status).toBe(201);
  expect(world.response?.body).toMatchObject({
    version: 1,
    createdBy: personOf(world, "food").userId,
  });
});

Then("the ingredient has protein {float}", ({ world }, protein: number) => {
  const body = world.response?.body as FoodIngredientBody;
  expect(body.nutrients).toContainEqual({ code: "protein", amount: protein });
});

Then("the ingredient has fat {float}", ({ world }, fat: number) => {
  const body = world.response?.body as FoodIngredientBody;
  expect(body.nutrients).toContainEqual({ code: "fat", amount: fat });
});

Then("the ingredient has no value for {string}", ({ world }, code: string) => {
  const body = world.response?.body as FoodIngredientBody;
  expect(body.nutrients.map((nutrient) => nutrient.code)).not.toContain(code);
});

Then("the ingredient is shown as {string}", ({ world }, name: string) => {
  expect(world.response?.status).toBe(200);
  expect((world.response?.body as FoodIngredientBody).name).toBe(name);
});

Then(
  "the ingredient is shown as {string} at version {int}",
  ({ world }, name: string, version: number) => {
    expect(world.response?.status).toBe(200);
    expect(world.response?.body).toMatchObject({ name, version });
  },
);

Then("searching for {string} finds no ingredient", async ({ world }, text: string) => {
  expect(await searchIngredients(world, `q=${encodeURIComponent(text)}`)).toEqual([]);
});

Then(
  "searching for {string} with archived ingredients finds {string}",
  async ({ world }, text: string, name: string) => {
    expect(
      await searchIngredients(world, `q=${encodeURIComponent(text)}&includeArchived=true`),
    ).toEqual([name]);
  },
);

Then("searching for {string} finds {string}", async ({ world }, text: string, name: string) => {
  expect(await searchIngredients(world, `q=${encodeURIComponent(text)}`)).toEqual([name]);
});

Then(
  "searching for {string} in {string} finds {string}",
  async ({ world }, text: string, language: string, name: string) => {
    expect(await searchIngredients(world, `q=${encodeURIComponent(text)}`, language)).toEqual([
      name,
    ]);
  },
);

Then(
  "searching in the category {string} finds {string}",
  async ({ world }, category: string, name: string) => {
    expect(await searchIngredients(world, `category=${category}`)).toEqual([name]);
  },
);

Then(
  "searching for the allergen {string} finds {string}",
  async ({ world }, allergen: string, name: string) => {
    expect(await searchIngredients(world, `allergen=${allergen}`)).toEqual([name]);
  },
);

Then(
  "searching for the diet type {string} finds {string}",
  async ({ world }, dietType: string, name: string) => {
    expect(await searchIngredients(world, `dietType=${dietType}`)).toEqual([name]);
  },
);
