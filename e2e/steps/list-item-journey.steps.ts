// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test } from "../support/fixtures.js";
import { listedItemOf } from "../support/list-items-of.js";
import { openListsAs } from "../support/list-browsers/open-lists-as.js";
import { addFieldOf } from "../support/list-pages/add-field-of.js";
import { checkboxOf } from "../support/list-pages/checkbox-of.js";
import { itemRowOf } from "../support/list-pages/item-row-of.js";
import { openListDetail } from "../support/list-pages/open-list-detail.js";
import { refocus } from "../support/list-pages/refocus.js";
import { assignToBen } from "../support/list-ui/assign-to-ben.js";
import { expectAssignedToBen } from "../support/list-ui/expect-assigned-to-ben.js";
import { tabTo } from "../support/tab-to.js";

const { Given, When, Then } = createBdd(test);

Given(/^Anna has opened the list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await ensureSignedIn(page, world);
  await openListDetail(page, world, title);
});

When(
  /^Anna moves to the checkbox of the item "([^"]*)" with the keyboard$/,
  async ({ page }, text: string) => {
    await tabTo(checkboxOf(page, text));
  },
);

When(
  /^Anna presses Space on the checkbox of the item "([^"]*)"$/,
  async ({ page }, text: string) => {
    await expect(checkboxOf(page, text)).toBeFocused();
    await page.keyboard.press("Space");
  },
);

Then(/^the checkbox of the item "([^"]*)" is checked$/, async ({ page }, text: string) => {
  await expect(checkboxOf(page, text)).toBeChecked();
});

When(
  /^Anna types "([^"]*)" in the add field and presses Enter$/,
  async ({ page }, text: string) => {
    await addFieldOf(page).fill(text);
    await addFieldOf(page).press("Enter");
  },
);

Then("the add field is empty and focused", async ({ page }) => {
  await expect(addFieldOf(page)).toHaveValue("");
  await expect(addFieldOf(page)).toBeFocused();
});

Then(
  /^Anna sees the item "([^"]*)" as bought without reloading the page$/,
  async ({ page }, text: string) => {
    await expect(async () => {
      await refocus(page);
      await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "bought", {
        timeout: 2_000,
      });
    }).toPass({ timeout: 30_000 });
  },
);

Then("Anna is told the list was changed by someone else", async ({ page }) => {
  await expect(page.getByText("Someone else changed this list.")).toBeVisible();
});

When(/^Anna opens the shared list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await ensureSignedIn(page, world);
  await openListDetail(page, world, title);
});

Then(/^Anna sees the item "([^"]*)" without a checkbox$/, async ({ page }, text: string) => {
  await expect(checkboxOf(page, text)).toBeDisabled();
});

Then(/^Anna sees no add field on the list "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(page.getByTestId("list-detail-header")).toContainText(title);
  await expect(addFieldOf(page)).toHaveCount(0);
});

When(/^Anna assigns the item "([^"]*)" to Ben$/, async ({ page, world }, text: string) => {
  await ensureSignedIn(page, world);
  if ((await itemRowOf(page, text).count()) === 0) {
    const { list } = await listedItemOf(world, await sessionOf(world, "Anna"), text);
    await openListDetail(page, world, list.title);
  }
  await assignToBen(page, world, text);
});

Then(/^Anna sees the item "([^"]*)" assigned to Ben$/, async ({ page, world }, text: string) => {
  if ((await itemRowOf(page, text).count()) === 0) {
    const { list } = await listedItemOf(world, await sessionOf(world, "Anna"), text);
    await openListDetail(page, world, list.title);
  }
  await expectAssignedToBen(page, text);
});

Then(/^Ben sees the item "([^"]*)" assigned to Ben$/, async ({ browser, world }, text: string) => {
  const page = await openListsAs(browser, world, "Ben");
  const { list } = await listedItemOf(world, await sessionOf(world, "Ben"), text);
  await openListDetail(page, world, list.title);
  await expectAssignedToBen(page, text);
});
