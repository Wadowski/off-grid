// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed } from "../support/factories/calendar-events.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test } from "../support/fixtures.js";
import { ADD_FIELD_NAME, itemRowOf, openListDetail, openListsPage } from "../support/list-pages.js";
import { openListsAs } from "../support/open-lists-as.js";

const { When } = createBdd(test);

When(
  /^Anna creates the family shopping list "([^"]*)" for "([^"]*)" in the web app$/,
  async ({ page, world }, title: string, family: string) => {
    await ensureSignedIn(page, world);
    await openListsPage(page);
    await page.getByTestId("lists-new-list").click();
    await page.getByTestId("new-list-name").fill(title);
    await page.getByTestId("segmented-option-shopping").click();
    await page.getByTestId("new-list-where").selectOption({ label: family });
    const created = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" && new URL(response.url()).pathname === "/api/lists",
    );
    await page.getByTestId("new-list-submit").click();
    const response = await created;
    expect(response.status(), `${title} could not be created`).toBe(201);
    const { id } = (await response.json()) as { id: string };
    world.lists ??= { lists: {} };
    world.lists.lists[title] = {
      id,
      title,
      ownerName: "Anna",
      familyId: familyIdNamed(world, family),
      familyName: family,
    };
    await expect(page.getByTestId("list-detail-header")).toContainText(title);
  },
);

When(
  /^Anna adds "([^"]*)" and "([^"]*)" to the open list$/,
  async ({ page }, first: string, second: string) => {
    const field = page.getByRole("combobox", { name: ADD_FIELD_NAME });
    for (const text of [first, second]) {
      await field.fill(text);
      await field.press("Enter");
      await expect(itemRowOf(page, text)).toBeVisible();
    }
  },
);

When(
  /^Ben checks the item "([^"]*)" in his own browser$/,
  async ({ browser, world }, text: string) => {
    const page = await openListsAs(browser, world, "Ben");
    const [list] = Object.values(world.lists?.lists ?? {});
    if (list === undefined) {
      throw new Error("No list was set up for this scenario.");
    }
    await openListDetail(page, world, list.title);
    await itemRowOf(page, text).getByRole("checkbox").check();
    await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "bought");
  },
);

When(/^Anna restores the list "([^"]*)" in the web app$/, async ({ page }, title: string) => {
  await openListsPage(page, "/lists/trash");
  const row = page.getByTestId("trash-list-row").filter({ hasText: title });
  await row.getByTestId("trash-list-restore").click();
  await expect(row).toHaveCount(0);
});
