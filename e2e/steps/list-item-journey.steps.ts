// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { test } from "../support/fixtures.js";
import { listedItemOf } from "../support/list-items-of.js";
import { openListsAs } from "../support/list-browsers/open-lists-as.js";
import { itemRowOf } from "../support/list-pages/item-row-of.js";
import { openListDetail } from "../support/list-pages/open-list-detail.js";
import { assignToBen } from "../support/list-ui/assign-to-ben.js";
import { expectAssignedToBen } from "../support/list-ui/expect-assigned-to-ben.js";

const { When, Then } = createBdd(test);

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
