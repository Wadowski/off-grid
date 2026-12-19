// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { expect, type APIResponse } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { SignedInPerson } from "../support/factories/notifications.js";
import type { FoodIngredientBody, FoodMealBody, FoodMealVersionBody } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const MEALS_PATH = "/api/food/meals";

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

const knownMeal = (world: ScenarioWorld): { id: string; versionNumber: number } => {
  if (world.foodMeal === undefined) {
    throw new Error("No meal was created in this scenario.");
  }
  return world.foodMeal;
};

const rememberMeal = (world: ScenarioWorld): void => {
  const body = world.response?.body as FoodMealBody | undefined;
  if (world.response?.status === 201 && body?.id !== undefined) {
    world.foodMeal = { id: body.id, versionNumber: body.currentVersionNumber };
    world.foodMealIds = [...(world.foodMealIds ?? []), body.id];
  }
};

const rememberPublishedVersion = (world: ScenarioWorld): void => {
  const body = world.response?.body as FoodMealVersionBody | undefined;
  if (world.response?.status === 201 && body?.versionNumber !== undefined) {
    world.foodMeal = { id: knownMeal(world).id, versionNumber: body.versionNumber };
  }
};

const createIngredient = async (world: ScenarioWorld, name: string): Promise<string> => {
  const response = await world.api.post(INGREDIENTS_PATH, {
    headers: bearer(personOf(world, "food")),
    data: { name, categoryCode: "grains", unit: "g" },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(201);
  const ingredient = (await response.json()) as FoodIngredientBody;
  world.foodMealIngredientId = ingredient.id;
  return ingredient.id;
};

const mealIngredientId = async (world: ScenarioWorld): Promise<string> =>
  world.foodMealIngredientId ?? (await createIngredient(world, "Oats"));

const mealDraft = (title: string, ingredientId: string) => ({
  title,
  servings: 2,
  ingredients: [{ ingredientId, quantity: 50 }],
});

const createMeal = async (
  world: ScenarioWorld,
  title: string,
  ingredientId: string,
): Promise<void> => {
  await recordResponse(
    world,
    await world.api.post(MEALS_PATH, {
      headers: bearer(personOf(world, "food")),
      data: mealDraft(title, ingredientId),
      failOnStatusCode: false,
    }),
  );
  rememberMeal(world);
};

const publishVersion = async (
  world: ScenarioWorld,
  person: SignedInPerson,
  title: string,
  basedOnVersion: number,
): Promise<void> => {
  await recordResponse(
    world,
    await world.api.post(`${MEALS_PATH}/${knownMeal(world).id}/versions`, {
      headers: bearer(person),
      data: { ...mealDraft(title, await mealIngredientId(world)), basedOnVersion },
      failOnStatusCode: false,
    }),
  );
  rememberPublishedVersion(world);
};

const openMeal = async (world: ScenarioWorld, person: SignedInPerson): Promise<void> => {
  await recordResponse(
    world,
    await world.api.get(`${MEALS_PATH}/${knownMeal(world).id}`, {
      headers: bearer(person),
      failOnStatusCode: false,
    }),
  );
};

const archiveMeal = async (world: ScenarioWorld, person: SignedInPerson): Promise<void> => {
  await recordResponse(
    world,
    await world.api.post(`${MEALS_PATH}/${knownMeal(world).id}/archive`, {
      headers: bearer(person),
      failOnStatusCode: false,
    }),
  );
};

const searchMeals = async (world: ScenarioWorld, query: string): Promise<string[]> => {
  const response = await world.api.get(`${MEALS_PATH}?${query}`, {
    headers: bearer(personOf(world, "food")),
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
  const body = (await response.json()) as { meals: FoodMealBody[] };
  const ownIds = new Set(world.foodMealIds ?? []);
  return body.meals.filter((meal) => ownIds.has(meal.id)).map((meal) => meal.currentVersion.title);
};

When(
  "the person creates the meal {string} with the ingredient {string}",
  async ({ world }, title: string, ingredientName: string) => {
    await createMeal(world, title, await createIngredient(world, ingredientName));
  },
);

When("the person creates a meal with an ingredient that does not exist", async ({ world }) => {
  await createMeal(world, "Porridge", randomUUID());
});

When("a request without a session creates a meal", async ({ world }) => {
  await recordResponse(
    world,
    await world.api.post(MEALS_PATH, {
      data: mealDraft("Porridge", randomUUID()),
      failOnStatusCode: false,
    }),
  );
});

Given("the person has created the meal {string}", async ({ world }, title: string) => {
  await createMeal(world, title, await mealIngredientId(world));
});

When("the other person opens the meal", async ({ world }) => {
  await openMeal(world, personOf(world, "foodOther"));
});

When("the person publishes a new version titled {string}", async ({ world }, title: string) => {
  await publishVersion(world, personOf(world, "food"), title, knownMeal(world).versionNumber);
});

Given(
  "the person has published a new version titled {string}",
  async ({ world }, title: string) => {
    await publishVersion(world, personOf(world, "food"), title, knownMeal(world).versionNumber);
  },
);

When(
  "the person publishes a new version titled {string} based on version {int}",
  async ({ world }, title: string, basedOnVersion: number) => {
    await publishVersion(world, personOf(world, "food"), title, basedOnVersion);
  },
);

When(
  "the other person publishes a new version titled {string}",
  async ({ world }, title: string) => {
    await publishVersion(
      world,
      personOf(world, "foodOther"),
      title,
      knownMeal(world).versionNumber,
    );
  },
);

When("the person opens version {int} of the meal", async ({ world }, versionNumber: number) => {
  await recordResponse(
    world,
    await world.api.get(`${MEALS_PATH}/${knownMeal(world).id}/versions/${versionNumber}`, {
      headers: bearer(personOf(world, "food")),
      failOnStatusCode: false,
    }),
  );
});

When(
  "the other person forks version {int} of the meal",
  async ({ world }, versionNumber: number) => {
    await recordResponse(
      world,
      await world.api.post(`${MEALS_PATH}/${knownMeal(world).id}/versions/${versionNumber}/fork`, {
        headers: bearer(personOf(world, "foodOther")),
        failOnStatusCode: false,
      }),
    );
  },
);

When("the person archives the meal", async ({ world }) => {
  await archiveMeal(world, personOf(world, "food"));
});

Given("the person has archived the meal", async ({ world }) => {
  await archiveMeal(world, personOf(world, "food"));
});

When("the other person archives the meal", async ({ world }) => {
  await archiveMeal(world, personOf(world, "foodOther"));
});

Then("the meal is created as version 1 by the person", ({ world }) => {
  expect(world.response?.status).toBe(201);
  expect(world.response?.body).toMatchObject({
    currentVersionNumber: 1,
    createdBy: personOf(world, "food").userId,
  });
});

Then(
  "the meal is shown as {string} at version {int}",
  ({ world }, title: string, versionNumber: number) => {
    expect(world.response?.status).toBe(200);
    expect(world.response?.body).toMatchObject({
      currentVersionNumber: versionNumber,
      currentVersion: { title },
    });
  },
);

Then("the published version is number {int}", ({ world }, versionNumber: number) => {
  expect(world.response?.status).toBe(201);
  expect(world.response?.body).toMatchObject({ versionNumber });
});

Then(
  "the person sees the meal as {string} at version {int}",
  async ({ world }, title: string, versionNumber: number) => {
    await openMeal(world, personOf(world, "food"));
    expect(world.response?.status).toBe(200);
    expect(world.response?.body).toMatchObject({
      currentVersionNumber: versionNumber,
      currentVersion: { title },
    });
  },
);

Then(
  "the version is titled {string} and has {int} ingredient",
  ({ world }, title: string, count: number) => {
    expect(world.response?.status).toBe(200);
    const version = world.response?.body as FoodMealVersionBody;
    expect(version.title).toBe(title);
    expect(version.ingredients).toHaveLength(count);
  },
);

Then(
  "the forked meal belongs to the other person at version {int} and was forked from version {int}",
  ({ world }, versionNumber: number, sourceVersion: number) => {
    expect(world.response?.status).toBe(201);
    expect(world.response?.body).toMatchObject({
      createdBy: personOf(world, "foodOther").userId,
      currentVersionNumber: versionNumber,
      forkedFrom: { mealId: knownMeal(world).id, versionNumber: sourceVersion },
    });
  },
);

Then("the forked meal is titled {string}", ({ world }, title: string) => {
  expect(world.response?.status).toBe(201);
  expect(world.response?.body).toMatchObject({ currentVersion: { title } });
});

Then("searching meals for {string} finds no meal", async ({ world }, text: string) => {
  expect(await searchMeals(world, `q=${encodeURIComponent(text)}`)).toEqual([]);
});

Then(
  "searching meals for {string} with archived meals finds {string}",
  async ({ world }, text: string, title: string) => {
    expect(await searchMeals(world, `q=${encodeURIComponent(text)}&includeArchived=true`)).toEqual([
      title,
    ]);
  },
);

Then(
  "searching meals for {string} finds {string}",
  async ({ world }, text: string, title: string) => {
    expect(await searchMeals(world, `q=${encodeURIComponent(text)}`)).toEqual([title]);
  },
);
