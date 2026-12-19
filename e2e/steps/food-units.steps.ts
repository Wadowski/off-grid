// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { signedInPerson, type SignedInPerson } from "../support/factories/notifications.js";

const { Given, When, Then } = createBdd(test);

const FOOD_UNITS_PATH = "/api/food/units";

const bearer = (person: SignedInPerson): Record<string, string> => ({
  authorization: `Bearer ${person.session.accessToken}`,
});

Given("a signed-in person", async ({ world }) => {
  world.people ??= {};
  world.people.food ??= await signedInPerson(world.api, "Food");
});

When("the person asks for the stored food units", async ({ world }) => {
  const person = world.people?.food;
  if (person === undefined) {
    throw new Error("No signed-in person is known in this scenario.");
  }
  const response = await world.api.get(FOOD_UNITS_PATH, {
    headers: bearer(person),
    failOnStatusCode: false,
  });
  world.response = {
    status: response.status(),
    body: await response.json().catch(() => undefined),
  };
});

When("a request without a session asks for the stored food units", async ({ world }) => {
  const response = await world.api.get(FOOD_UNITS_PATH, { failOnStatusCode: false });
  world.response = {
    status: response.status(),
    body: await response.json().catch(() => undefined),
  };
});

Then("the stored food units are g, ml and piece", ({ world }) => {
  expect(world.response?.status).toBe(200);
  const units = (world.response?.body as { units: { code: string }[] }).units;
  expect(units.map((unit) => unit.code)).toEqual(["g", "ml", "piece"]);
});
