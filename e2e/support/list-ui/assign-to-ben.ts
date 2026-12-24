// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import type { ScenarioWorld } from "../fixtures.js";
import { itemRowOf } from "../list-pages/item-row-of.js";
import { userIdOf } from "../user-id-of.js";
import { expectAssignedToBen } from "./expect-assigned-to-ben.js";

export const assignToBen = async (
  page: Page,
  world: ScenarioWorld,
  text: string,
): Promise<void> => {
  const benId = await userIdOf(world, "Ben");
  const row = itemRowOf(page, text);
  await row.getByTestId("list-item-assignee").click();
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      new URL(response.url()).pathname.startsWith("/api/lists/items/"),
  );
  await row.getByTestId(`list-item-assignee-option-${benId}`).click();
  expect((await saved).ok()).toBe(true);
  await expectAssignedToBen(page, text);
};
