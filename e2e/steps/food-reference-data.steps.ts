// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type APIRequestContext } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { signedInPerson, type SignedInPerson } from "../support/factories/notifications.js";

const { Given, When, Then } = createBdd(test);

const FOOD_PATH = "/api/food";

const bearer = (person: SignedInPerson): Record<string, string> => ({
  authorization: `Bearer ${person.session.accessToken}`,
});

const withLanguage = (language: string): Record<string, string> => ({
  "accept-language": language,
});

const knownPerson = (
  people: Record<string, SignedInPerson> | undefined,
  key: string,
): SignedInPerson => {
  const person = people?.[key];
  if (person === undefined) {
    throw new Error(`No signed-in person "${key}" is known in this scenario.`);
  }
  return person;
};

const requestAs = async (api: APIRequestContext, path: string, headers: Record<string, string>) => {
  const response = await api.get(path, { headers, failOnStatusCode: false });
  return { status: response.status(), body: await response.json().catch(() => undefined) };
};

Given("another signed-in person", async ({ world }) => {
  world.people ??= {};
  world.people.foodOther ??= await signedInPerson(world.api, "Other");
});

When("the person asks for the nutrients in {string}", async ({ world }, language: string) => {
  const person = knownPerson(world.people, "food");
  world.response = await requestAs(world.api, `${FOOD_PATH}/nutrients`, {
    ...bearer(person),
    ...withLanguage(language),
  });
});

When("the person asks for the allergens in {string}", async ({ world }, language: string) => {
  const person = knownPerson(world.people, "food");
  world.response = await requestAs(world.api, `${FOOD_PATH}/allergens`, {
    ...bearer(person),
    ...withLanguage(language),
  });
});

When("the person asks for the diet types in {string}", async ({ world }, language: string) => {
  const person = knownPerson(world.people, "food");
  world.response = await requestAs(world.api, `${FOOD_PATH}/diet-types`, {
    ...bearer(person),
    ...withLanguage(language),
  });
});

When(
  "the person asks for the ingredient categories in {string}",
  async ({ world }, language: string) => {
    const person = knownPerson(world.people, "food");
    world.response = await requestAs(world.api, `${FOOD_PATH}/ingredient-categories`, {
      ...bearer(person),
      ...withLanguage(language),
    });
  },
);

When(
  "the second person asks for the ingredient categories in {string}",
  async ({ world }, language: string) => {
    const person = knownPerson(world.people, "foodOther");
    world.response = await requestAs(world.api, `${FOOD_PATH}/ingredient-categories`, {
      ...bearer(person),
      ...withLanguage(language),
    });
  },
);

When("the first person adds the ingredient category {string}", async ({ world }, name: string) => {
  const person = knownPerson(world.people, "food");
  const response = await world.api.post(`${FOOD_PATH}/ingredient-categories`, {
    headers: bearer(person),
    data: { name },
    failOnStatusCode: false,
  });
  world.response = {
    status: response.status(),
    body: await response.json().catch(() => undefined),
  };
});

When("the person adds the ingredient category {string}", async ({ world }, name: string) => {
  const person = knownPerson(world.people, "food");
  const response = await world.api.post(`${FOOD_PATH}/ingredient-categories`, {
    headers: bearer(person),
    data: { name },
    failOnStatusCode: false,
  });
  world.response = {
    status: response.status(),
    body: await response.json().catch(() => undefined),
  };
});

When(
  "a request without a session asks for the allergens in {string}",
  async ({ world }, language: string) => {
    world.response = await requestAs(world.api, `${FOOD_PATH}/allergens`, withLanguage(language));
  },
);

Then("the category is created", ({ world }) => {
  expect(world.response?.status).toBe(201);
});

Then(
  "the nutrients include {string}, {string} and {string}",
  ({ world }, first: string, second: string, third: string) => {
    expect(world.response?.status).toBe(200);
    const codes = (world.response?.body as { nutrients: { code: string }[] }).nutrients.map(
      (n) => n.code,
    );
    expect(codes).toEqual(expect.arrayContaining([first, second, third]));
  },
);

Then(
  "{string} is a macro nutrient measured in {string}",
  ({ world }, code: string, unit: string) => {
    const nutrients = (
      world.response?.body as { nutrients: { code: string; group: string; unit: string }[] }
    ).nutrients;
    expect(nutrients.find((n) => n.code === code)).toMatchObject({ group: "macro", unit });
  },
);

Then("there are 14 allergens", ({ world }) => {
  expect(world.response?.status).toBe(200);
  expect((world.response?.body as { allergens: unknown[] }).allergens).toHaveLength(14);
});

Then("the allergen {string} is named {string}", ({ world }, code: string, name: string) => {
  const allergens = (world.response?.body as { allergens: { code: string; name: string }[] })
    .allergens;
  expect(allergens.find((allergen) => allergen.code === code)?.name).toBe(name);
});

Then(
  "the diet types include {string}, {string} and {string}",
  ({ world }, first: string, second: string, third: string) => {
    expect(world.response?.status).toBe(200);
    const codes = (world.response?.body as { dietTypes: { code: string }[] }).dietTypes.map(
      (d) => d.code,
    );
    expect(codes).toEqual(expect.arrayContaining([first, second, third]));
  },
);

Then(
  "the ingredient categories include {string}, {string} and {string}",
  ({ world }, first: string, second: string, third: string) => {
    expect(world.response?.status).toBe(200);
    const codes = (world.response?.body as { categories: { code: string }[] }).categories.map(
      (c) => c.code,
    );
    expect(codes).toEqual(expect.arrayContaining([first, second, third]));
  },
);

Then("the ingredient categories include {string}", ({ world }, name: string) => {
  expect(world.response?.status).toBe(200);
  const names = (world.response?.body as { categories: { name: string }[] }).categories.map(
    (c) => c.name,
  );
  expect(names).toContain(name);
});
