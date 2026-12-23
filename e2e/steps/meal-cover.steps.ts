// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  expectCardPhoto,
  expectNoCardPhoto,
  uploadCoverPhoto,
  waitUntilShared,
} from "../support/cover-photos.js";
import {
  createDiscoveryMeal,
  discoveryMeal,
  rememberDiscoveryMeal,
  scenarioTag,
} from "../support/discovery-meals.js";
import { createFamilyAs, joinFamilyAs, listDrivesAs } from "../support/factories/files.js";
import { signedInPerson } from "../support/factories/notifications.js";
import { leaveFamily } from "../support/family-sessions.js";
import { OATS, ensureOats } from "../support/ensure-oats.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { personOf } from "../support/food-meal-helpers.js";
import { openAs } from "../support/food-web-helpers.js";
import { samplePng } from "../support/sample-png.js";

const { Given, When, Then } = createBdd(test);

const familyPhotos = new WeakMap<ScenarioWorld, { id: string; name: string }>();
const photoIds = new WeakMap<ScenarioWorld, string>();
const joinedFamilies = new WeakMap<ScenarioWorld, { id: string; name: string }>();

const joinOtherFamily = async (world: ScenarioWorld): Promise<{ id: string; name: string }> => {
  const owner = await signedInPerson(world.api, "Owner");
  const member = personOf(world, "food").session;
  const family = await createFamilyAs(world.api, owner.session, `Family ${scenarioTag(world)}`);
  await joinFamilyAs(world.api, owner.session, family.id, member);
  joinedFamilies.set(world, family);
  return family;
};

const createMealWithCover = async (
  world: ScenarioWorld,
  title: string,
  familyId: string | null,
  key: "food" | "foodOther" = "food",
): Promise<void> => {
  const photo = await uploadCoverPhoto(world, key, familyId);
  photoIds.set(world, photo.id);
  await createDiscoveryMeal(world, title, { coverFileId: photo.id }, key);
  await waitUntilShared(world, photo.id);
};

const startMealInEditor = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
): Promise<string> => {
  await ensureOats(world);
  await openAs(page, world, "food", "/meals/new");
  const tagged = `${title} ${scenarioTag(world)}`;
  await page.getByLabel("Title", { exact: true }).fill(tagged);
  await page.getByLabel("Search ingredients", { exact: true }).fill(OATS);
  await page.getByRole("button", { name: OATS, exact: true }).first().click();
  return tagged;
};

const saveNewMeal = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  await page.getByRole("button", { name: "Save meal", exact: true }).click();
  await page.waitForURL((url) => /\/meals\/(?!new$)[^/]+$/.test(url.pathname));
  const id = new URL(page.url()).pathname.split("/").pop() ?? "";
  rememberDiscoveryMeal(world, title, { id, title: `${title} ${scenarioTag(world)}` });
};

Given(
  "the other person has created the meal {string} with a cover photo",
  async ({ world }, title: string) => {
    await createMealWithCover(world, title, null, "foodOther");
  },
);

Given(
  "the person has created the meal {string} with a cover photo",
  async ({ world }, title: string) => {
    await createMealWithCover(world, title, null);
  },
);

Given("the person's family drive has a photo", async ({ world }) => {
  const family = await joinOtherFamily(world);
  familyPhotos.set(world, await uploadCoverPhoto(world, "food", family.id));
});

Given(
  "the person has created the meal {string} with a family photo as its cover",
  async ({ world }, title: string) => {
    const family = await joinOtherFamily(world);
    await createMealWithCover(world, title, family.id);
  },
);

When(
  "the person starts a meal titled {string} with an uploaded cover photo",
  async ({ page, world }, title: string) => {
    await startMealInEditor(page, world, title);
    await page.getByTestId("meal-cover-upload-input").setInputFiles({
      name: `cover-${randomUUID().slice(0, 8)}.png`,
      mimeType: "image/png",
      buffer: samplePng(),
    });
    await expect(page.getByTestId("meal-cover-preview")).toBeVisible();
  },
);

Then("the editor says that everyone on this server can see the photo", async ({ page }) => {
  await expect(page.getByTestId("meal-cover-notice")).toContainText(
    "Everyone with an account on this server can see this photo",
  );
});

When("the person saves the meal {string}", async ({ page, world }, title: string) => {
  await saveNewMeal(page, world, title);
});

When(
  "the person creates a meal titled {string} with the family photo as its cover",
  async ({ page, world }, title: string) => {
    const family = joinedFamilies.get(world);
    const photo = familyPhotos.get(world);
    if (family === undefined || photo === undefined) {
      throw new Error("No family photo was prepared for this scenario.");
    }
    const drives = await listDrivesAs(world.api, personOf(world, "food").session);
    const drive = drives.find((listed) => listed.familyId === family.id);
    await startMealInEditor(page, world, title);
    await page.getByTestId("meal-cover-choose").click();
    const picker = page.getByTestId("cover-picker-dialog");
    await picker.getByTestId(`cover-picker-drive-${drive?.id}`).click();
    await picker.getByRole("button", { name: photo.name }).click();
    await picker.getByTestId("cover-picker-use").click();
    await expect(page.getByTestId("meal-cover-preview")).toBeVisible();
    await saveNewMeal(page, world, title);
  },
);

When(
  "the person removes the cover of {string} in the editor and saves it",
  async ({ page, world }, title: string) => {
    const meal = discoveryMeal(world, title);
    await openAs(page, world, "food", `/meals/${meal.id}/edit`);
    await page.getByTestId("meal-cover-remove").click();
    await page.getByRole("button", { name: "Save meal", exact: true }).click();
    await page.waitForURL(new RegExp(`/meals/${meal.id}$`));
  },
);

When(
  "the person renames the meal {string} to {string} in the editor",
  async ({ page, world }, title: string, newTitle: string) => {
    const meal = discoveryMeal(world, title);
    const renamed = `${newTitle} ${scenarioTag(world)}`;
    await openAs(page, world, "food", `/meals/${meal.id}/edit`);
    await expect(page.getByTestId("meal-cover-preview")).toBeVisible();
    await page.getByLabel("Title", { exact: true }).fill(renamed);
    await page.getByRole("button", { name: "Save meal", exact: true }).click();
    await page.waitForURL(new RegExp(`/meals/${meal.id}$`));
    rememberDiscoveryMeal(world, newTitle, { id: meal.id, title: renamed });
  },
);

When("the other person deletes the cover photo", async ({ world }) => {
  const response = await world.api.post(`/api/files/${photoIds.get(world)}/trash`, {
    headers: { authorization: `Bearer ${personOf(world, "foodOther").session.accessToken}` },
    failOnStatusCode: false,
  });
  expect(response.status()).toBe(200);
});

When("the person leaves the family", async ({ world }) => {
  const family = joinedFamilies.get(world);
  await leaveFamily(world.api, personOf(world, "food").session, family?.id ?? "");
});

Then(
  "the other person sees the cover photo of {string}",
  async ({ page, world }, title: string) => {
    await expectCardPhoto(page, world, "foodOther", discoveryMeal(world, title));
  },
);

Then("the person sees the cover photo of {string}", async ({ page, world }, title: string) => {
  await expectCardPhoto(page, world, "food", discoveryMeal(world, title));
});

Then("the person sees no cover photo for {string}", async ({ page, world }, title: string) => {
  await expectNoCardPhoto(page, world, "food", discoveryMeal(world, title));
});

Then(
  "the other person sees no cover photo for {string}",
  async ({ page, world }, title: string) => {
    await expectNoCardPhoto(page, world, "foodOther", discoveryMeal(world, title));
  },
);

Given(
  "the person has created the meal {string} with the other person's private photo as its cover",
  async ({ world }, title: string) => {
    const photo = await uploadCoverPhoto(world, "foodOther", null);
    await createDiscoveryMeal(world, title, { coverFileId: photo.id });
    await createMealWithCover(world, "Shared after it", null);
  },
);
