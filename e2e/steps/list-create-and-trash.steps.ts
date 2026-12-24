// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import {
  countListsAs,
  listListItemsAs,
  trashListAs,
  trashListItemAs,
} from "../support/factories/lists.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test } from "../support/fixtures.js";
import { listedItemOf } from "../support/list-items-of.js";
import { openListsAs } from "../support/list-browsers/open-lists-as.js";
import { pageOpenedFor } from "../support/list-browsers/page-opened-for.js";
import { cardTitled } from "../support/list-pages/card-titled.js";
import { itemRowOf } from "../support/list-pages/item-row-of.js";
import { openListDetail } from "../support/list-pages/open-list-detail.js";
import { openListsPage } from "../support/list-pages/open-lists-page.js";
import { createListInWeb } from "../support/list-ui/create-list-in-web.js";
import { storedListNamed } from "../support/stored-list-named.js";

const { Given, When, Then } = createBdd(test);

const TYPE_LABELS = { general: "General", shopping: "Shopping" } as const;

When(/^Anna creates a general list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await createListInWeb(page, world, title, "general");
});

When(/^Anna creates a shopping list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await createListInWeb(page, world, title, "shopping");
});

Then(/^Anna sees the list "([^"]*)" in her lists$/, async ({ page, world }, title: string) => {
  await ensureSignedIn(page, world);
  await openListsPage(page);
  await expect(cardTitled(page, title)).toBeVisible();
});

Then(
  /^the list "([^"]*)" is of type (general|shopping)$/,
  async ({ page }, title: string, listType: string) => {
    await expect(cardTitled(page, title).getByTestId("list-card-type")).toHaveText(
      TYPE_LABELS[listType as keyof typeof TYPE_LABELS],
    );
  },
);

When("Ben opens his lists", async ({ browser, world }) => {
  await openListsAs(browser, world, "Ben");
});

Then(/^Ben sees no list "([^"]*)"$/, async ({ world }, title: string) => {
  const page = pageOpenedFor(world, "Ben");
  await openListsPage(page);
  await expect(page.getByTestId("lists-rail")).toBeVisible();
  await expect(cardTitled(page, title)).toHaveCount(0);
});

When(/^Anna deletes the list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await ensureSignedIn(page, world);
  await openListDetail(page, world, title);
  await page.getByTestId("list-actions").click();
  await page.getByTestId("list-action-trash").click();
  await page.getByTestId("delete-list-confirm").click();
  await expect(page.getByTestId("delete-list-dialog")).toHaveCount(0);
});

Then(/^Anna sees no list "([^"]*)" in her lists$/, async ({ page }, title: string) => {
  await openListsPage(page);
  await expect(cardTitled(page, title)).toHaveCount(0);
});

Then(/^Anna sees the list "([^"]*)" in her list trash$/, async ({ page }, title: string) => {
  await openListsPage(page, "/lists/trash");
  await expect(page.getByTestId("trash-list-row").filter({ hasText: title })).toBeVisible();
});

Given(/^Anna has deleted the list "([^"]*)"$/, async ({ world }, title: string) => {
  const list = storedListNamed(world, title);
  const trashed = await trashListAs(
    world.api,
    await sessionOf(world, "Anna"),
    list.id,
    list.familyId,
  );
  expect(trashed.status, `Anna could not delete ${title}`).toBe(200);
});

Given(/^Anna has deleted the item "([^"]*)"$/, async ({ world }, text: string) => {
  const session = await sessionOf(world, "Anna");
  const { list, item } = await listedItemOf(world, session, text);
  const trashed = await trashListItemAs(world.api, session, item.id, list.familyId);
  expect(trashed.status, `Anna could not delete ${text}`).toBe(200);
});

Then(
  /^Anna sees no item "([^"]*)" on the list "([^"]*)"$/,
  async ({ page, world }, text: string, title: string) => {
    const list = storedListNamed(world, title);
    const listed = await listListItemsAs(
      world.api,
      await sessionOf(world, "Anna"),
      list.id,
      list.familyId,
    );
    expect(listed.status).toBe(200);
    const { items } = listed.body as { items: { text: string }[] };
    expect(items.map((item) => item.text)).not.toContain(text);
    await expect(
      page.locator('[data-testid="list-item-row"], [data-testid="mobile-item-row"]').first(),
    ).toBeVisible();
    await expect(itemRowOf(page, text)).toHaveCount(0);
  },
);

Then("Anna has no lists", async ({ world }) => {
  const counted = await countListsAs(world.api, await sessionOf(world, "Anna"));
  expect(counted.status).toBe(200);
  expect(counted.body).toMatchObject({ all: 0 });
});
