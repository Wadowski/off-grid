// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { ensureSignedIn } from "../ensure-signed-in.js";
import type { ScenarioWorld } from "../fixtures.js";
import { openListsPage } from "../list-pages/open-lists-page.js";

export const createListInWeb = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  listType: "general" | "shopping",
  familyId?: string,
): Promise<string> => {
  await ensureSignedIn(page, world);
  await openListsPage(page);
  await page.getByTestId("lists-new-list").click();
  await page.getByTestId("new-list-name").fill(title);
  await page.getByTestId(`segmented-option-${listType}`).click();
  if (familyId !== undefined) {
    await page.getByTestId("new-list-where").selectOption(familyId);
  }
  const created = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" && new URL(response.url()).pathname === "/api/lists",
  );
  await page.getByTestId("new-list-submit").click();
  const response = await created;
  expect(response.status(), `${title} could not be created`).toBe(201);
  await expect(page.getByTestId("new-list-dialog")).toHaveCount(0);
  return ((await response.json()) as { id: string }).id;
};
