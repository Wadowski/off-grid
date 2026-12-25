// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import type { SignedInPerson } from "./factories/notifications.js";
import type { ScenarioWorld } from "./fixtures.js";
import { bearer, personOf } from "./food-meal-helpers.js";
import { scenarioClientAddress } from "./scenario-client-address.js";
import { webBaseUrl } from "./stack.js";
import type { FoodKey } from "./types.js";

const signedInAs = new WeakMap<Page, FoodKey>();
const peopleWithFamily = new WeakSet<SignedInPerson>();

export const signIn = async (page: Page, person: SignedInPerson): Promise<void> => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": scenarioClientAddress() });
  await page.goto(`${webBaseUrl()}/sign-in`);
  await page.getByTestId("sign-in-email").fill(person.email);
  await page.getByTestId("sign-in-password").fill(person.password);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"));
};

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

export const openAs = async (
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
