// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { checkListItemAs } from "../support/factories/lists.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test } from "../support/fixtures.js";
import { listedItemOf } from "../support/list-items-of.js";
import { closeOpenedPages } from "../support/list-browsers/close-opened-pages.js";
import { openListsAs } from "../support/list-browsers/open-lists-as.js";
import { pageOpenedFor } from "../support/list-browsers/page-opened-for.js";
import { itemRowOf } from "../support/list-pages/item-row-of.js";
import { openListDetail } from "../support/list-pages/open-list-detail.js";
import { refocus } from "../support/list-pages/refocus.js";
import { openShareDialogFor } from "../support/list-share/open-share-dialog-for.js";
import { shareDialogOf } from "../support/list-share/share-dialog-of.js";
import { shareListWith } from "../support/list-share/share-list-with.js";
import { shareRowOf } from "../support/list-share/share-row-of.js";
import { waitUntilListedAsTarget } from "../support/list-share/wait-until-listed-as-target.js";
import { revealShareTarget } from "../support/share-targets/reveal-share-target.js";
import { tabTo } from "../support/tab-to.js";
import { userIdOf } from "../support/user-id-of.js";

const { Given, When, Then, After } = createBdd(test);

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
  /^Anna shares the list "([^"]*)" with Ben for (viewing|editing)$/,
  async ({ page, world }, title: string, level: string) => {
    await waitUntilListedAsTarget(world, "Anna", "Ben");
    await openShareDialogFor(page, world, title);
    await shareListWith(page, await userIdOf(world, "Ben"), level === "editing" ? "edit" : "view");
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
    await expect(shareDialogOf(page)).toBeVisible();
    await expect(shareDialogOf(page)).toContainText("Not shared with anyone yet.");
    await expect(shareRowOf(page, await userIdOf(world, "Ben"))).toHaveCount(0);
  },
);

When(
  /^Anna opens the share dialog for the list "([^"]*)" and uses only the keyboard$/,
  async ({ page, world }, title: string) => {
    await waitUntilListedAsTarget(world, "Anna", "Ben");
    await ensureSignedIn(page, world);
    await openListDetail(page, world, title);
    await page.getByTestId("list-share-button").focus();
    await page.keyboard.press("Enter");
    await expect(shareDialogOf(page)).toBeVisible();
  },
);

Then("Anna can add Ben for viewing from the dialog", async ({ page, world }) => {
  const benId = await userIdOf(world, "Ben");
  const dialog = shareDialogOf(page);
  const search = dialog.locator('input[name="share-person-search"]');
  await tabTo(search);
  const searched = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname.endsWith("/share-targets") && url.searchParams.get("query") === "Ben";
  });
  await page.keyboard.type("Ben");
  expect((await searched).ok()).toBe(true);
  const option = await revealShareTarget(dialog, benId);
  await tabTo(option);
  await page.keyboard.press("Enter");
  await tabTo(dialog.getByRole("button", { name: "Share", exact: true }));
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
    await expect(
      pageOpenedFor(world, "Ben")
        .getByTestId("lists-shared-sharer")
        .filter({ hasText: sharer })
        .getByRole("link", { name: new RegExp(title) }),
    ).toBeVisible();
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
