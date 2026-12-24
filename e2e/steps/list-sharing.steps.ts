// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { checkListItemAs } from "../support/factories/lists.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { listedItemOf } from "../support/list-items-of.js";
import { itemRowOf, openListDetail, refocus } from "../support/list-pages.js";
import {
  openShareDialog,
  revealShareTarget,
  shareDialogOf,
  shareListWith,
  shareRowOf,
} from "../support/list-share-ui.js";
import { closeOpenedPages, openListsAs, pageOpenedFor } from "../support/open-lists-as.js";

const { Given, When, Then, After } = createBdd(test);

const MAX_TABS = 40;

const userIdOf = async (world: ScenarioWorld, who: string): Promise<string> =>
  (await sessionOf(world, who)).userId;

const openShareDialogFor = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
): Promise<void> => {
  await ensureSignedIn(page, world);
  await openListDetail(page, world, title);
  await openShareDialog(page);
};

const tabUntilFocused = async (page: Page, testId: string, userId?: string): Promise<void> => {
  const selector =
    userId === undefined
      ? `[data-testid="${testId}"]`
      : `[data-testid="${testId}"][data-user-id="${userId}"]`;
  const target = shareDialogOf(page).locator(selector);
  for (let pressed = 0; pressed < MAX_TABS; pressed++) {
    if (await target.evaluate((element) => element === element.ownerDocument.activeElement)) {
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error(`The keyboard never reached ${testId}.`);
};

const expectSharedUnder = async (
  world: ScenarioWorld,
  title: string,
  sharer: string,
): Promise<void> => {
  const page = pageOpenedFor(world, "Ben");
  await expect(
    page
      .getByTestId("lists-shared-sharer")
      .filter({ hasText: sharer })
      .getByRole("link", { name: new RegExp(title) }),
  ).toBeVisible();
};

Then(
  /^the item "([^"]*)" is (bought|to buy) for Anna$/,
  async ({ world }, text: string, state: string) => {
    const { item } = await listedItemOf(world, await sessionOf(world, "Anna"), text);
    expect(item.status).toBe(state === "bought" ? "bought" : "to_buy");
  },
);

When(/^Ben tries to mark the item "([^"]*)" as bought$/, async ({ world }, text: string) => {
  const ben = await sessionOf(world, "Ben");
  const { list, item } = await listedItemOf(world, await sessionOf(world, "Anna"), text);
  world.response = await checkListItemAs(world.api, ben, item.id, item.version, list.familyId);
});

Then("Ben is told he cannot change this list", async ({ browser, world }) => {
  expect(world.response?.status).toBe(403);
  const page = await openListsAs(browser, world, "Ben");
  const [list] = Object.values(world.lists?.lists ?? {});
  if (list === undefined) {
    throw new Error("No list was set up for this scenario.");
  }
  await openListDetail(page, world, list.title);
  await expect(page.getByTestId("list-detail-header")).toContainText("View only");
  await expect(page.getByRole("checkbox").first()).toBeDisabled();
});

When(
  /^Anna shares the list "([^"]*)" with Ben for viewing$/,
  async ({ page, world }, title: string) => {
    await openShareDialogFor(page, world, title);
    await shareListWith(page, await userIdOf(world, "Ben"));
  },
);

Then(
  /^Anna sees Ben with access to the list "([^"]*)" as (view only|editing)$/,
  async ({ page, world }, title: string, access: string) => {
    if (!(await shareDialogOf(page).isVisible())) {
      await openShareDialogFor(page, world, title);
    }
    await expect(shareRowOf(page, await userIdOf(world, "Ben")).getByRole("combobox")).toHaveValue(
      access === "editing" ? "edit" : "view",
    );
  },
);

When(
  /^Anna changes Ben's access to the list "([^"]*)" to editing$/,
  async ({ page, world }, title: string) => {
    await openShareDialogFor(page, world, title);
    const changed = page.waitForResponse((response) => response.request().method() === "PATCH");
    await shareRowOf(page, await userIdOf(world, "Ben"))
      .getByRole("combobox")
      .selectOption("edit");
    expect((await changed).ok()).toBe(true);
  },
);

When(/^Anna stops sharing the list "([^"]*)" with Ben$/, async ({ page, world }, title: string) => {
  await openShareDialogFor(page, world, title);
  await shareDialogOf(page).getByRole("button", { name: "Remove Ben" }).click();
});

Then(
  /^Anna no longer sees Ben with access to the list "([^"]*)"$/,
  async ({ page, world }, title: string) => {
    await expect(page.getByTestId("list-detail-header")).toContainText(title);
    await expect(shareRowOf(page, await userIdOf(world, "Ben"))).toHaveCount(0);
  },
);

When(
  /^Anna opens the share dialog for the list "([^"]*)" and uses only the keyboard$/,
  async ({ page, world }, title: string) => {
    await ensureSignedIn(page, world);
    await openListDetail(page, world, title);
    await page.getByTestId("list-share-button").focus();
    await page.keyboard.press("Enter");
    await expect(shareDialogOf(page)).toBeVisible();
  },
);

Then("Anna can add Ben for viewing from the dialog", async ({ page, world }) => {
  const benId = await userIdOf(world, "Ben");
  const search = shareDialogOf(page).locator('input[name="share-person-search"]');
  await expect(search).toBeVisible();
  for (let pressed = 0; pressed < MAX_TABS; pressed++) {
    if (await search.evaluate((element) => element === element.ownerDocument.activeElement)) {
      break;
    }
    await page.keyboard.press("Tab");
  }
  await expect(search).toBeFocused();
  await page.keyboard.type("Ben");
  await revealShareTarget(page, benId);
  await tabUntilFocused(page, "share-target-option", benId);
  await page.keyboard.press("Enter");
  const share = shareDialogOf(page).getByRole("button", { name: "Share", exact: true });
  for (let pressed = 0; pressed < MAX_TABS; pressed++) {
    if (await share.evaluate((element) => element === element.ownerDocument.activeElement)) {
      break;
    }
    await page.keyboard.press("Tab");
  }
  await page.keyboard.press("Enter");
  await expect(shareRowOf(page, benId)).toBeVisible();
});

Given("Ben has opened his shared lists", async ({ browser, world }) => {
  await openListsAs(browser, world, "Ben");
});

When("Ben opens his shared lists", async ({ browser, world }) => {
  await openListsAs(browser, world, "Ben");
});

When("Ben returns to his shared lists", async ({ world }) => {
  await refocus(pageOpenedFor(world, "Ben"));
});

Then(
  /^Ben sees the list "([^"]*)" under (\w+)$/,
  async ({ world }, title: string, sharer: string) => {
    await expectSharedUnder(world, title, sharer);
  },
);

Then(
  /^Ben sees the shared list "([^"]*)" as view only in his own browser$/,
  async ({ browser, world }, title: string) => {
    const page = await openListsAs(browser, world, "Ben");
    await openListDetail(page, world, title);
    await expect(page.getByTestId("list-detail-header")).toContainText("View only");
    await expect(page.getByRole("checkbox").first()).toBeDisabled();
  },
);

Then(
  /^Ben is refused when he tries to change the item "([^"]*)"$/,
  async ({ world }, text: string) => {
    const ben = await sessionOf(world, "Ben");
    const { list, item } = await listedItemOf(world, await sessionOf(world, "Anna"), text);
    const refused = await checkListItemAs(world.api, ben, item.id, item.version, list.familyId);
    expect(refused.status).toBe(403);
    await expect(itemRowOf(pageOpenedFor(world, "Ben"), text)).toHaveAttribute(
      "data-status",
      "to_buy",
    );
  },
);

After({ tags: "@module:lists" }, async ({ world }) => {
  await closeOpenedPages(world);
});
