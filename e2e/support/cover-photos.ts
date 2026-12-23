// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { mealCard, searchDiscovery } from "./discovery-meals.js";
import { eventually } from "./eventually.js";
import { uploadFileAs, waitForDrives } from "./factories/files.js";
import type { ScenarioWorld } from "./fixtures.js";
import type { CoverPhoto, DiscoveryMeal, FoodKey } from "./types.js";
import { bearer, personOf } from "./food-meal-helpers.js";
import { openAs } from "./food-web-helpers.js";
import { samplePng } from "./sample-png.js";

export const uploadCoverPhoto = async (
  world: ScenarioWorld,
  key: FoodKey,
  familyId: string | null,
): Promise<CoverPhoto> => {
  const { session } = personOf(world, key);
  const drives = await waitForDrives(world.api, session, (listed) =>
    listed.some((drive) => drive.familyId === familyId),
  );
  const drive = drives.find((listed) => listed.familyId === familyId);
  const name = `cover-${randomUUID().slice(0, 8)}.png`;
  const uploaded = await uploadFileAs(world.api, session, drive?.id ?? "", {
    name,
    parentId: null,
    body: samplePng(),
    contentType: "image/png",
  });
  expect(uploaded.status).toBe(201);
  return { id: (uploaded.body as { id: string }).id, name };
};

export const waitUntilShared = async (world: ScenarioWorld, fileId: string): Promise<void> => {
  await eventually(
    async () => {
      const response = await world.api.post(`/api/shared-covers/${fileId}/content-tickets`, {
        headers: bearer(personOf(world, "food")),
        failOnStatusCode: false,
      });
      expect(response.status(), "the cover is not shared yet").toBe(201);
    },
    { timeout: 15_000, interval: 250 },
  );
};

const openCardAs = async (
  page: Page,
  world: ScenarioWorld,
  key: FoodKey,
  meal: DiscoveryMeal,
): Promise<void> => {
  await openAs(page, world, key, "/meals");
  await searchDiscovery(page, meal.title);
  await expect(mealCard(page, meal.id)).toBeVisible();
};

export const expectCardPhoto = async (
  page: Page,
  world: ScenarioWorld,
  key: FoodKey,
  meal: DiscoveryMeal,
): Promise<void> => {
  await expect(async () => {
    await openCardAs(page, world, key, meal);
    const image = mealCard(page, meal.id).getByTestId("meal-cover-image");
    await image.scrollIntoViewIfNeeded({ timeout: 2_000 });
    await expect(image).toHaveJSProperty("complete", true, { timeout: 2_000 });
    expect(
      await image.evaluate((element) => (element as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0);
  }).toPass({ timeout: 20_000 });
};

export const expectNoCardPhoto = async (
  page: Page,
  world: ScenarioWorld,
  key: FoodKey,
  meal: DiscoveryMeal,
): Promise<void> => {
  await expect(async () => {
    await openCardAs(page, world, key, meal);
    const card = mealCard(page, meal.id);
    await card.scrollIntoViewIfNeeded({ timeout: 2_000 });
    await expect(card.getByTestId("meal-cover")).toHaveAttribute(
      "data-cover-state",
      /^(none|unavailable)$/,
      { timeout: 5_000 },
    );
    await expect(card.getByTestId("meal-cover-image")).toHaveCount(0, { timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
};
