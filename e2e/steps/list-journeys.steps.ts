// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed } from "../support/factories/calendar-events.js";
import { test } from "../support/fixtures.js";
import { openListsAs } from "../support/list-browsers/open-lists-as.js";
import { addFieldOf } from "../support/list-pages/add-field-of.js";
import { checkboxOf } from "../support/list-pages/checkbox-of.js";
import { itemRowOf } from "../support/list-pages/item-row-of.js";
import { openListDetail } from "../support/list-pages/open-list-detail.js";
import { createListInWeb } from "../support/list-ui/create-list-in-web.js";
import { waitUntilFamilyListReadable } from "../support/wait-until-family-list-readable.js";

import { markPageAsNotReloaded } from "../support/list-pages/mark-page-as-not-reloaded.js";

const { When } = createBdd(test);

When(
  /^Anna creates the family shopping list "([^"]*)" for "([^"]*)" in the web app$/,
  async ({ page, world }, title: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    const id = await createListInWeb(page, world, title, "shopping", familyId);
    await waitUntilFamilyListReadable(world, id, familyId, family);
    world.lists ??= { lists: {} };
    world.lists.lists[title] = { id, title, ownerName: "Anna", familyId, familyName: family };
    await expect(page.getByTestId("list-detail-header")).toContainText(title);
  },
);

When(
  /^Anna adds "([^"]*)" and "([^"]*)" to the open list$/,
  async ({ page }, first: string, second: string) => {
    const field = addFieldOf(page);
    for (const text of [first, second]) {
      await field.fill(text);
      await field.press("Enter");
      await expect(itemRowOf(page, text)).toBeVisible();
    }
    await markPageAsNotReloaded(page);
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
    await checkboxOf(page, text).check();
    await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "bought");
  },
);
