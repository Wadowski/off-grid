// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { listedItemOf } from "../support/list-items-of.js";
import { ADD_FIELD_NAME, itemRowOf, openListDetail, refocus } from "../support/list-pages.js";
import { openListsAs, pageOpenedFor } from "../support/open-lists-as.js";

const { Given, When, Then } = createBdd(test);

const MAX_TABS = 60;

const checkboxOf = (page: Page, text: string): Locator =>
  itemRowOf(page, text).getByRole("checkbox");

const addFieldOf = (page: Page): Locator => page.getByRole("combobox", { name: ADD_FIELD_NAME });

const tabTo = async (page: Page, target: Locator): Promise<void> => {
  await expect(target).toBeVisible();
  for (let pressed = 0; pressed < MAX_TABS; pressed++) {
    if (await target.evaluate((element) => element === element.ownerDocument.activeElement)) {
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error("The keyboard never reached the control.");
};

const assignToBen = async (page: Page, world: ScenarioWorld, text: string): Promise<void> => {
  const ben = await sessionOf(world, "Ben");
  await itemRowOf(page, text).getByTestId("list-item-assignee").click();
  await page.getByTestId(`list-item-assignee-option-${ben.userId}`).click();
  await expect(itemRowOf(page, text).getByTestId("list-item-assignee")).toHaveAttribute(
    "aria-label",
    /Assigned to Ben/,
  );
};

const expectAssignedToBen = async (page: Page, text: string): Promise<void> => {
  await expect(itemRowOf(page, text).getByTestId("list-item-assignee")).toHaveAttribute(
    "aria-label",
    /Assigned to Ben/,
  );
};

Given(/^Anna has opened the list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await ensureSignedIn(page, world);
  await openListDetail(page, world, title);
});

When(
  /^Anna moves to the checkbox of the item "([^"]*)" with the keyboard$/,
  async ({ page }, text: string) => {
    await tabTo(page, checkboxOf(page, text));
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
  await expectAssignedToBen(pageOpenedFor(world, "Ben"), text);
});
