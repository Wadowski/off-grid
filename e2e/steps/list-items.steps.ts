// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import type { JsonResponse, Session } from "../support/factories/instance-admin.js";
import {
  addListItemAs,
  checkListItemAs,
  createListAs,
  listListItemsAs,
  shareListAs,
} from "../support/factories/lists.js";
import type { ListItemRowBody, ListsWorld } from "../support/factories/types.js";
import { joinFamilyWithInvitation } from "../support/family-sessions.js";
import { addFieldOf } from "../support/list-screens.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";
import { storedListNamed } from "../support/stored-list-named.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_WIDTH = 1440;
const DESKTOP_HEIGHT = 900;
const LIST_PATH_PREFIX = "/lists/all";
const SHARED_LIST_PATH_PREFIX = "/lists/shared-";
const ANNA = "Anna";
const BEN = "Ben";
const KEYBOARD_TAB_LIMIT = 100;

const bodyOf = (response: JsonResponse): unknown => response.body;

const expectStatus = (response: JsonResponse, status: number, message: string): void => {
  expect(
    response.status,
    `${message} (status ${response.status}, body ${JSON.stringify(response.body)})`,
  ).toBe(status);
};

const listsOf = (world: ScenarioWorld): ListsWorld => {
  world.lists ??= { lists: {} };
  return world.lists;
};

const itemsOf = async (
  world: ScenarioWorld,
  session: Session,
  listId: string,
  familyId: string | null,
): Promise<ListItemRowBody[]> => {
  const response = await listListItemsAs(world.api, session, listId, familyId);
  expectStatus(response, 200, "The items of the list could not be read");
  return (bodyOf(response) as { items: ListItemRowBody[] }).items;
};

const pollItemsOf = async (
  world: ScenarioWorld,
  who: string,
  session: Session,
  listId: string,
  familyId: string | null,
): Promise<ListItemRowBody[]> => {
  let items: ListItemRowBody[] = [];
  let lastStatus = 0;
  await expect
    .poll(
      async () => {
        const response = await listListItemsAs(world.api, session, listId, familyId);
        lastStatus = response.status;
        if (response.status === 200) {
          items = (bodyOf(response) as { items: ListItemRowBody[] }).items;
        }
        return response.status;
      },
      { timeout: 15_000 },
    )
    .toBe(200)
    .catch(() => undefined);
  expect(
    lastStatus,
    `${who} cannot read the items of list ${listId} in family ${familyId ?? "none"} (status ${lastStatus})`,
  ).toBe(200);
  return items;
};

const itemNamed = (items: ListItemRowBody[], text: string): ListItemRowBody => {
  const item = items.find((candidate) => candidate.text === text);
  if (item === undefined) {
    throw new Error(`The item ${text} is not on the list.`);
  }
  return item;
};

const seenVersions = new WeakMap<ScenarioWorld, Map<string, number>>();
const conflictReplies = new WeakMap<ScenarioWorld, JsonResponse>();

const seenVersionsOf = (world: ScenarioWorld): Map<string, number> => {
  const known = seenVersions.get(world);
  if (known !== undefined) {
    return known;
  }
  const created = new Map<string, number>();
  seenVersions.set(world, created);
  return created;
};

const openListPathAs = async (page: Page, path: string): Promise<void> => {
  await page.setViewportSize({ width: DESKTOP_WIDTH, height: DESKTOP_HEIGHT });
  if (page.url() !== path) {
    await page.goto(path);
  }
  await expect(page.getByTestId("list-detail-header")).toBeVisible();
};

const openListAs = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  const list = storedListNamed(world, title);
  await openListPathAs(page, `${webBaseUrl()}${LIST_PATH_PREFIX}/${encodeURIComponent(list.id)}`);
};

const markPageAsNotReloaded = (page: Page): Promise<void> =>
  page.evaluate(() => {
    Object.assign(window, { openedWithoutReload: true });
  });

const isStillTheOpenedPage = (page: Page): Promise<boolean> =>
  page.evaluate(() => "openedWithoutReload" in window);

const returnToWindow = (page: Page): Promise<void> =>
  page.evaluate(() => {
    window.dispatchEvent(new Event("focus"));
  });

const openListWithItemAs = async (
  page: Page,
  world: ScenarioWorld,
  text: string,
): Promise<void> => {
  const session = await ownSessionOf(world);
  for (const list of Object.values(listsOf(world).lists)) {
    const items = await itemsOf(world, session, list.id, list.familyId);
    if (items.some((item) => item.text === text)) {
      await openListAs(page, world, list.title);
      return;
    }
  }
  throw new Error(`No list of this scenario has the item ${text}.`);
};

const itemRowOf = (page: Page, text: string): Locator =>
  page
    .locator('[data-testid="list-item-row"], [data-testid="mobile-item-row"]')
    .filter({ hasText: text });

const checkboxOf = (page: Page, text: string): Locator =>
  itemRowOf(page, text).getByRole("checkbox");

const isFocused = (locator: Locator): Promise<boolean> =>
  locator.evaluate((element) => element === document.activeElement);

const tabToCheckboxOf = async (page: Page, text: string): Promise<void> => {
  const checkbox = checkboxOf(page, text);
  for (let press = 0; press < KEYBOARD_TAB_LIMIT; press++) {
    if (await isFocused(checkbox)) {
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error(`The keyboard could not reach the checkbox of the item ${text}.`);
};

const selectPhoneTabHoldingDoneState = async (page: Page, done: boolean): Promise<void> => {
  const detail = page.getByTestId("lists-mobile-detail");
  if ((await detail.count()) === 0) {
    return;
  }
  await detail.getByTestId(done ? "segmented-option-done" : "segmented-option-open").click();
};

const createPersonalShoppingListAs = async (
  world: ScenarioWorld,
  title: string,
): Promise<string> => {
  const session = await ownSessionOf(world);
  const created = await createListAs(world.api, session, {
    scope: "personal",
    title,
    listType: "shopping",
  });
  expectStatus(created, 201, `Anna could not create the list ${title}`);
  const listId = (bodyOf(created) as { id: string }).id;
  listsOf(world).lists[title] = { id: listId, title, ownerName: ANNA, familyId: null };
  return listId;
};

Given(
  /^Anna has a personal shopping list "([^"]*)" with the item "([^"]*)" marked as bought$/,
  async ({ world }, title: string, text: string) => {
    const session = await ownSessionOf(world);
    const listId = await createPersonalShoppingListAs(world, title);
    const added = await addListItemAs(world.api, session, listId, text);
    expectStatus(added, 201, `Anna could not add ${text}`);
    const checked = await checkListItemAs(
      world.api,
      session,
      (bodyOf(added) as { id: string }).id,
      (bodyOf(added) as { version: number }).version,
    );
    expectStatus(checked, 200, `Anna could not mark ${text} as bought`);
  },
);

Given(
  /^Anna has a personal shopping list "([^"]*)" with the item "([^"]*)" marked as bought and the item "([^"]*)" to buy$/,
  async ({ world }, title: string, boughtText: string, openText: string) => {
    const session = await ownSessionOf(world);
    const listId = await createPersonalShoppingListAs(world, title);
    const bought = await addListItemAs(world.api, session, listId, boughtText);
    expectStatus(bought, 201, `Anna could not add ${boughtText}`);
    const checked = await checkListItemAs(
      world.api,
      session,
      (bodyOf(bought) as { id: string }).id,
      (bodyOf(bought) as { version: number }).version,
    );
    expectStatus(checked, 200, `Anna could not mark ${boughtText} as bought`);
    const open = await addListItemAs(world.api, session, listId, openText);
    expectStatus(open, 201, `Anna could not add ${openText}`);
  },
);

Given(/^Ben has joined Anna's family "([^"]*)"$/, async ({ world }, name: string) => {
  const owner = await ownSessionOf(world);
  const response = await world.api.get("/api/families", {
    headers: { authorization: `Bearer ${owner.accessToken}` },
    failOnStatusCode: false,
  });
  expect(response.status(), "Anna's families could not be read").toBe(200);
  const { families } = (await response.json()) as { families: { id: string; name: string }[] };
  const family = families.find((candidate) => candidate.name === name);
  if (family === undefined) {
    throw new Error(`Anna has no family named ${name}.`);
  }
  world.families.push({ id: family.id, name: family.name });
  await joinFamilyWithInvitation(world.api, owner, await sessionOf(world, BEN), family.id);
});

Given(/^Anna and Ben have both opened the item "([^"]*)"$/, async ({ world }, text: string) => {
  const list = Object.values(listsOf(world).lists).find((stored) => stored.familyId !== null);
  if (list === undefined) {
    throw new Error("No family list is set up for this scenario.");
  }
  const annaItem = itemNamed(
    await pollItemsOf(world, ANNA, await ownSessionOf(world), list.id, list.familyId),
    text,
  );
  const benItem = itemNamed(
    await pollItemsOf(world, BEN, await sessionOf(world, BEN), list.id, list.familyId),
    text,
  );
  expect(benItem.version, `Ben and Anna must see the same version of ${text}`).toBe(
    annaItem.version,
  );
  seenVersionsOf(world).set(text, benItem.version);
});

Given(/^Anna has marked the item "([^"]*)" as bought$/, async ({ world }, text: string) => {
  const list = Object.values(listsOf(world).lists).find((stored) => stored.familyId !== null);
  if (list === undefined) {
    throw new Error("No family list is set up for this scenario.");
  }
  const session = await ownSessionOf(world);
  const item = itemNamed(await itemsOf(world, session, list.id, list.familyId), text);
  const checked = await checkListItemAs(world.api, session, item.id, item.version, list.familyId);
  expectStatus(checked, 200, `Anna could not mark ${text} as bought`);
});

When(
  /^Anna types the item "([^"]*)" into the list "([^"]*)" and presses Enter$/,
  async ({ page, world }, text: string, title: string) => {
    await openListAs(page, world, title);
    const field = addFieldOf(page);
    await field.fill(text);
    await field.press("Enter");
  },
);

When(/^Anna opens the list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await openListAs(page, world, title);
});

Given(/^Anna has opened the list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await openListAs(page, world, title);
  await expect(page.getByRole("combobox", { name: "Add an item" })).toBeVisible();
  await markPageAsNotReloaded(page);
});

Given(/^Ben has shared the list "([^"]*)" with Anna as view$/, async ({ world }, title: string) => {
  const owner = await sessionOf(world, BEN);
  const recipient = await ownSessionOf(world);
  const list = storedListNamed(world, title);
  await expect
    .poll(
      async () =>
        (
          await shareListAs(world.api, owner, list.id, {
            sharedWithUserId: recipient.userId,
            accessType: "view",
          })
        ).status,
      { message: `Ben could not share ${title} with Anna`, timeout: 20_000 },
    )
    .toBe(201);
});

When(/^Anna opens the shared list "([^"]*)"$/, async ({ page, world }, title: string) => {
  const owner = await sessionOf(world, BEN);
  const list = storedListNamed(world, title);
  await openListPathAs(
    page,
    `${webBaseUrl()}${SHARED_LIST_PATH_PREFIX}${owner.userId}/${encodeURIComponent(list.id)}`,
  );
});

When(
  /^Anna moves to the checkbox of the item "([^"]*)" with the keyboard$/,
  async ({ page }, text: string) => {
    await tabToCheckboxOf(page, text);
  },
);

When(
  /^Anna presses Space on the checkbox of the item "([^"]*)"$/,
  async ({ page }, text: string) => {
    await expect(checkboxOf(page, text)).toBeFocused();
    await page.keyboard.press("Space");
  },
);

When(/^Anna marks the item "([^"]*)" as bought$/, async ({ page, world }, text: string) => {
  await openListWithItemAs(page, world, text);
  await checkboxOf(page, text).check();
});

When(/^Anna unchecks the item "([^"]*)"$/, async ({ page, world }, text: string) => {
  await openListWithItemAs(page, world, text);
  await checkboxOf(page, text).uncheck();
});

When(/^Anna checks the item "([^"]*)"$/, async ({ page, world }, text: string) => {
  await openListWithItemAs(page, world, text);
  await checkboxOf(page, text).check();
});

When(/^Ben marks the item "([^"]*)" as bought$/, async ({ world }, text: string) => {
  const list = Object.values(listsOf(world).lists).find((stored) => stored.familyId !== null);
  if (list === undefined) {
    throw new Error("No family list is set up for this scenario.");
  }
  const ben = await sessionOf(world, BEN);
  const item = itemNamed(await pollItemsOf(world, BEN, ben, list.id, list.familyId), text);
  const seenVersion = seenVersionsOf(world).get(text);
  const reply = await checkListItemAs(
    world.api,
    ben,
    item.id,
    seenVersion ?? item.version,
    list.familyId,
  );
  if (seenVersion === undefined) {
    expectStatus(reply, 200, `Ben could not mark ${item.text} as bought`);
    return;
  }
  conflictReplies.set(world, reply);
});

Then(
  /^Anna sees the item "([^"]*)" on the list "([^"]*)"$/,
  async ({ page, world }, text: string, title: string) => {
    if (!page.url().includes(storedListNamed(world, title).id)) {
      await openListAs(page, world, title);
    }
    await expect(itemRowOf(page, text)).toBeVisible();
  },
);

Then(/^Anna sees the item "([^"]*)" as bought$/, async ({ page }, text: string) => {
  await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "bought");
});

Then(
  /^Anna sees the item "([^"]*)" as bought without reloading the page$/,
  async ({ page }, text: string) => {
    await expect(async () => {
      await returnToWindow(page);
      await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "bought", {
        timeout: 1_000,
      });
    }).toPass({ timeout: 15_000 });
    expect(await isStillTheOpenedPage(page), "The page must not have been reloaded").toBe(true);
  },
);

Then("Anna is told the list was changed by someone else", async ({ page }) => {
  await expect(page.getByTestId("list-item-changed-notice")).toBeVisible();
});

Then(/^Anna sees the item "([^"]*)" to buy$/, async ({ page }, text: string) => {
  await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "to_buy");
});

When(
  "Anna chooses to mark the item {string} as bought from its actions",
  async ({ page, world }, text: string) => {
    await openListWithItemAs(page, world, text);
    await itemRowOf(page, text).getByTestId("list-item-actions").click();
    await page.getByTestId("list-item-status-option-bought").click();
  },
);

Then(/^Anna sees the done group below the open items$/, async ({ page }) => {
  const doneGroup = page.getByTestId("list-item-done-group");
  const openRows = page.getByTestId("list-item-open-rows");
  await expect(doneGroup).toBeVisible();
  const doneBox = await doneGroup.boundingBox();
  const openBox = await openRows.boundingBox();
  if (doneBox === null || openBox === null) {
    throw new Error("The done group and the open rows must both be rendered.");
  }
  expect(doneBox.y, "The done group must start below the open items").toBeGreaterThanOrEqual(
    openBox.y + openBox.height,
  );
});

Then(/^the item "([^"]*)" is to buy$/, async ({ page }, text: string) => {
  await selectPhoneTabHoldingDoneState(page, false);
  await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "to_buy");
});

Then(/^the item "([^"]*)" is bought$/, async ({ page }, text: string) => {
  await selectPhoneTabHoldingDoneState(page, true);
  await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "bought");
});

Then(/^the item "([^"]*)" is done$/, async ({ page }, text: string) => {
  await selectPhoneTabHoldingDoneState(page, true);
  await expect(itemRowOf(page, text)).toHaveAttribute("data-status", "done");
});

Then(/^the item "([^"]*)" is checked$/, async ({ page }, text: string) => {
  await expect(checkboxOf(page, text)).toBeChecked();
});

Then(/^the item "([^"]*)" is not checked$/, async ({ page }, text: string) => {
  await expect(checkboxOf(page, text)).not.toBeChecked();
});

Then("Anna cannot check the item {string}", async ({ page }, text: string) => {
  await expect(checkboxOf(page, text)).toBeDisabled();
});

Then(/^Ben is told the item was changed by someone else$/, async ({ world }) => {
  const reply = conflictReplies.get(world);
  if (reply === undefined) {
    throw new Error("Ben has not changed an item in this scenario.");
  }
  expect(reply.status, "Ben's stale change must be refused with a conflict").toBe(409);
  expect(bodyOf(reply)).toMatchObject({ code: "VERSION_CONFLICT" });
});
