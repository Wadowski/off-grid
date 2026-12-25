// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { ensureSignedIn } from "../ensure-signed-in.js";
import type { ScenarioWorld } from "../fixtures.js";
import { openListsPage } from "../list-pages/open-lists-page.js";
import { startNewList } from "../list-screens.js";

export const createListInWeb = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  listType: "general" | "shopping",
  familyId?: string,
): Promise<string> => {
  await ensureSignedIn(page, world);
  await openListsPage(page);
  await startNewList(page);
  await page.getByTestId("new-list-title").fill(title);
  await page.getByTestId("new-list-type").getByTestId(`segmented-option-${listType}`).click();
  if (familyId !== undefined) {
    await page.getByTestId("new-list-space").selectOption(familyId);
  }
  const created = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" && new URL(response.url()).pathname === "/api/lists",
  );
  await page.getByTestId("new-list-submit").click();
  const response = await created;
  expect(response.status(), `${title} could not be created`).toBe(201);
  await expect(page.getByTestId("create-list-dialog")).toHaveCount(0);
  return ((await response.json()) as { id: string }).id;
};
