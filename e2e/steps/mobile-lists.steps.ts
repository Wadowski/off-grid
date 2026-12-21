// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { sessionOf } from "../support/factories/calendar-events.js";
import type { Session } from "../support/factories/instance-admin.js";
import { createFamilyAs } from "../support/factories/files.js";
import { joinFamilyWithInvitation } from "../support/family-sessions.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import {
  addListItemAs,
  countListsAs,
  createListAs,
  shareListAs,
  trashListAs,
} from "../support/factories/lists.js";
import type { ListsWorld, ListTypeName } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { holdResponseUntilReleased } from "../support/hold-response-until-released.js";
import { releaseHeld } from "../support/release-held-get.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const PHONE_WIDTH = 375;
const PHONE_HEIGHT = 812;
const LISTS_PATH = "/lists";
const TRASH_PATH = "/lists/trash";
const ALL_VIEW = "all";
const SHARED_VIEW_PREFIX = "shared-";
const ANNA = "Anna";
const BEN = "Ben";
const ITEMS_ROUTE = /\/api\/lists\/[^/]+\/items/;
const ITEMS_HELD_KEY = "list-items";
const ADD_FIELD_NAME = "Add an item";
const STATUS_SHEET_TEST_ID = "mobile-status-sheet";
const STATUS_BY_LABEL: Record<string, string> = {
  "To buy": "to_buy",
  Bought: "bought",
  Open: "open",
  Done: "done",
};
const SHOPPING_STATUS_LABELS = ["To buy", "Bought"] as const;

const listsOf = (world: ScenarioWorld): ListsWorld => {
  world.lists ??= { lists: {} };
  return world.lists;
};

const storedListNamed = (world: ScenarioWorld, title: string) => {
  const stored = listsOf(world).lists[title];
  if (stored === undefined) {
    throw new Error(`The list ${title} was not set up in this scenario.`);
  }
  return stored;
};

const expectOk = (response: JsonResponse, message: string): JsonResponse => {
  expect(
    response.status,
    `${message} (status ${response.status}, body ${JSON.stringify(response.body)})`,
  ).toBeLessThan(300);
  return response;
};

const idOf = (response: JsonResponse): string => (response.body as { id: string }).id;

const latestFamilyId = (world: ScenarioWorld): string => {
  const family = world.families[world.families.length - 1];
  if (family === undefined) {
    throw new Error("No family is set up in this scenario.");
  }
  return family.id;
};

const createListWithItemsAs = async (
  world: ScenarioWorld,
  input: {
    title: string;
    listType: ListTypeName;
    items: readonly string[];
    familyId: string | null;
    scope: "personal" | "family";
    owner?: Session;
  },
): Promise<string> => {
  const session = input.owner ?? (await ownSessionOf(world));
  const created = expectOk(
    await createListAs(
      world.api,
      session,
      { scope: input.scope, title: input.title, listType: input.listType },
      input.familyId,
    ),
    `Anna could not create the list ${input.title}`,
  );
  const listId = idOf(created);
  listsOf(world).lists[input.title] = {
    id: listId,
    title: input.title,
    ownerName: ANNA,
    familyId: input.familyId,
  };
  for (const text of input.items) {
    expectOk(
      await addListItemAs(world.api, session, listId, text, input.familyId),
      `Anna could not add ${text}`,
    );
  }
  return listId;
};

const itemRowOf = (page: Page, text: string): Locator =>
  page.getByTestId("mobile-item-row").filter({ hasText: text });

const checkboxOf = (page: Page, text: string): Locator =>
  itemRowOf(page, text).getByRole("checkbox");

const statusButtonOf = (page: Page, text: string): Locator =>
  itemRowOf(page, text).getByTestId("list-item-status");

const assigneeButtonOf = (page: Page, text: string): Locator =>
  itemRowOf(page, text).getByTestId("list-item-assignee");

const addFieldOf = (page: Page): Locator => page.getByRole("textbox", { name: ADD_FIELD_NAME });

const openPhonePath = async (page: Page, path: string): Promise<void> => {
  await page.setViewportSize({ width: PHONE_WIDTH, height: PHONE_HEIGHT });
  await page.goto(`${webBaseUrl()}${path}`);
};

const phoneDetailPathOf = (world: ScenarioWorld, title: string): string => {
  const stored = storedListNamed(world, title);
  const view = stored.familyId === null ? ALL_VIEW : `family-${stored.familyId}`;
  return `/lists/${view}/${encodeURIComponent(stored.id)}`;
};

const openPhoneDetailAs = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
): Promise<void> => {
  await openPhonePath(page, phoneDetailPathOf(world, title));
  await expect(page.getByTestId("lists-mobile-detail")).toBeVisible();
};

const setColorScheme = async (page: Page, scheme: "light" | "dark"): Promise<void> => {
  await page.emulateMedia({ colorScheme: scheme });
};

Given(
  /^Anna has a personal shopping list "([^"]*)" with the items "([^"]*)" and "([^"]*)"$/,
  async ({ world }, title: string, first: string, second: string) => {
    await createListWithItemsAs(world, {
      title,
      listType: "shopping",
      items: [first, second],
      familyId: null,
      scope: "personal",
    });
  },
);

Given(
  /^Anna belongs to the family "([^"]*)" with "([^"]*)" as a member$/,
  async ({ world }, family: string, memberName: string) => {
    const session = await ownSessionOf(world);
    const created = await createFamilyAs(world.api, session, family);
    world.families.push(created);
    const member = await sessionOf(world, memberName.split(" ")[0] ?? memberName);
    await joinFamilyWithInvitation(world.api, session, member, created.id);
  },
);

Given(
  /^Anna has a family shopping list "([^"]*)" with the item "([^"]*)"$/,
  async ({ world }, title: string, text: string) => {
    const owner = await sessionOf(world, ANNA);
    const listId = await createListWithItemsAs(world, {
      title,
      listType: "shopping",
      items: [text],
      familyId: latestFamilyId(world),
      scope: "family",
      owner,
    });
    const recipient = await sessionOf(world, BEN);
    await expect
      .poll(
        async () =>
          (
            await shareListAs(world.api, owner, listId, {
              sharedWithUserId: recipient.userId,
              accessType: "edit",
            })
          ).status,
        { message: `Anna could not share ${title} with Ben`, timeout: 20_000 },
      )
      .toBe(201);
    const session = await ownSessionOf(world);
    const familyId = latestFamilyId(world);
    await expect
      .poll(
        async () => {
          const counts = await countListsAs(world.api, session);
          const families = (counts.body as { families?: { familyId: string }[] }).families ?? [];
          return families.some((entry) => entry.familyId === familyId);
        },
        { message: "The lists module did not learn about the family in time", timeout: 20_000 },
      )
      .toBe(true);
  },
);

Given(
  /^Anna has a personal shopping list "([^"]*)" with the item "([^"]*)" shared with Ben for editing$/,
  async ({ world }, title: string, text: string) => {
    const owner = await sessionOf(world, ANNA);
    const listId = await createListWithItemsAs(world, {
      title,
      listType: "shopping",
      items: [text],
      familyId: null,
      scope: "personal",
      owner,
    });
    const recipient = await sessionOf(world, BEN);
    await expect
      .poll(
        async () =>
          (
            await shareListAs(world.api, owner, listId, {
              sharedWithUserId: recipient.userId,
              accessType: "edit",
            })
          ).status,
        { message: `Anna could not share ${title} with Ben`, timeout: 20_000 },
      )
      .toBe(201);
  },
);

Given(
  /^Anna has shared the list "([^"]*)" with Ben as view only with the item "([^"]*)"$/,
  async ({ world }, title: string, text: string) => {
    const owner = await sessionOf(world, ANNA);
    const listId = await createListWithItemsAs(world, {
      title,
      listType: "shopping",
      items: [text],
      familyId: null,
      scope: "personal",
      owner,
    });
    const recipient = await ownSessionOf(world);
    await expect
      .poll(
        async () =>
          (
            await shareListAs(world.api, owner, listId, {
              sharedWithUserId: recipient.userId,
              accessType: "view",
            })
          ).status,
        { message: `Anna could not share ${title} with Ben`, timeout: 20_000 },
      )
      .toBe(201);
  },
);

Given(
  /^Anna has deleted the personal shopping list "([^"]*)"$/,
  async ({ world }, title: string) => {
    const session = await ownSessionOf(world);
    const listId = await createListWithItemsAs(world, {
      title,
      listType: "shopping",
      items: [],
      familyId: null,
      scope: "personal",
    });
    expectOk(await trashListAs(world.api, session, listId), `Anna could not delete ${title}`);
  },
);

Given("the list items load slowly", async ({ page }) => {
  await holdResponseUntilReleased(page, { key: ITEMS_HELD_KEY, pattern: ITEMS_ROUTE });
});

When("Anna opens the lists page on a phone", async ({ page }) => {
  await openPhonePath(page, LISTS_PATH);
});

When("Anna opens the Shopping collection", async ({ page }) => {
  await page.getByTestId("lists-collection-row-shopping").click();
});

When("Anna goes back to the collections", async ({ page }) => {
  await page.getByRole("link", { name: "Lists", exact: true }).first().click();
});

When("Anna opens the trash on a phone", async ({ page }) => {
  await openPhonePath(page, TRASH_PATH);
});

When(/^Anna opens the list "([^"]*)" on a phone$/, async ({ page, world }, title: string) => {
  await openPhoneDetailAs(page, world, title);
});

When(
  /^Anna opens the list "([^"]*)" on a phone in the (light|dark) theme$/,
  async ({ page, world }, title: string, scheme: string) => {
    await setColorScheme(page, scheme === "light" ? "light" : "dark");
    await openPhoneDetailAs(page, world, title);
  },
);

When(/^Ben opens the list "([^"]*)" on a phone$/, async ({ page, world }, title: string) => {
  const stored = storedListNamed(world, title);
  const owner = await sessionOf(world, ANNA);
  await openPhonePath(page, `/lists/${SHARED_VIEW_PREFIX}${owner.userId}/${stored.id}`);
  await expect(page.getByTestId("lists-mobile-detail")).toBeVisible();
});

When("Anna taps the checkbox of the item {string}", async ({ page }, text: string) => {
  await checkboxOf(page, text).click();
});

When("Anna opens the status sheet of the item {string}", async ({ page }, text: string) => {
  await statusButtonOf(page, text).click();
});

When(
  /^Anna opens the status sheet of the item "([^"]*)" with the keyboard$/,
  async ({ page }, text: string) => {
    await statusButtonOf(page, text).focus();
    await page.keyboard.press("Enter");
  },
);

When(/^Anna chooses "([^"]*)" in the status sheet$/, async ({ page }, label: string) => {
  const status = STATUS_BY_LABEL[label];
  if (status === undefined) {
    throw new Error(`${label} is not a list item status.`);
  }
  await page.getByTestId(`mobile-status-option-${status}`).click();
});

When("Anna opens the assignee sheet of the item {string}", async ({ page }, text: string) => {
  await assigneeButtonOf(page, text).click();
});

When(
  /^Anna assigns the item "([^"]*)" to "([^"]*)"$/,
  async ({ page, world }, text: string, name: string) => {
    const assignee = await sessionOf(world, name.split(" ")[0] ?? name);
    const option = page.getByTestId(`mobile-assignee-option-${assignee.userId}`);
    await expect(option).toBeVisible();
    await option.click();
  },
);

When(
  /^Anna types the item "([^"]*)" into the add field and presses Enter$/,
  async ({ page }, text: string) => {
    const field = addFieldOf(page);
    await field.fill(text);
    await field.press("Enter");
  },
);

Then(/^the Collections screen lists the General collection$/, async ({ page }) => {
  await expect(page.getByTestId("lists-collection-row-general")).toBeVisible();
});

Then(
  /^the Collections screen lists the Shopping collection with a count of (\d+)$/,
  async ({ page }, count: string) => {
    await expect(page.getByTestId("lists-collection-row-shopping")).toContainText(
      new RegExp(`(^|\\D)${count}(\\D|$)`),
    );
  },
);

Then(/^the Collections screen lists the Personal collection$/, async ({ page }) => {
  await expect(page.getByTestId("lists-collection-row-personal")).toBeVisible();
});

Then(/^the Collections screen lists the Trash row$/, async ({ page }) => {
  await expect(page.getByTestId("lists-collections-row-trash")).toBeVisible();
});

Then("the lists screen shows the list {string}", async ({ page }, title: string) => {
  await expect(page.getByTestId("list-card").filter({ hasText: title })).toBeVisible();
});

Then("the Collections screen is shown", async ({ page }) => {
  await expect(page.getByTestId("lists-collections-page")).toBeVisible();
});

Then("the list detail shows the item {string}", async ({ page }, text: string) => {
  await expect(itemRowOf(page, text)).toBeVisible();
});

Then(
  /^the list detail toggle shows "([^"]*)" and "([^"]*)"$/,
  async ({ page }, open: string, done: string) => {
    const toggle = page.getByRole("group");
    await expect(toggle).toContainText(open);
    await expect(toggle).toContainText(done);
  },
);

Then("the status sheet shows {string} as the current status", async ({ page }, label: string) => {
  const status = STATUS_BY_LABEL[label];
  if (status === undefined) {
    throw new Error(`${label} is not a list item status.`);
  }
  await expect(
    page.getByTestId(`mobile-status-option-${status}`).locator('[data-icon="check"]'),
  ).toHaveCount(1);
});

Then(
  /^the item "([^"]*)" is assigned to "([^"]*)"$/,
  async ({ page }, text: string, name: string) => {
    const initials = name
      .split(" ")
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
    await expect(assigneeButtonOf(page, text)).toContainText(initials);
  },
);

Then(/^the item "([^"]*)" has no checkbox action$/, async ({ page }, text: string) => {
  await expect(checkboxOf(page, text)).toBeDisabled();
});

Then(/^the item "([^"]*)" has no status control$/, async ({ page }, text: string) => {
  await expect(statusButtonOf(page, text)).toHaveCount(0);
});

Then("the list detail shows no add field", async ({ page }) => {
  await expect(addFieldOf(page)).toHaveCount(0);
});

Then("the add field is focused and empty", async ({ page }) => {
  const field = addFieldOf(page);
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("");
});

Then("the trash no longer shows the list {string}", async ({ page }, title: string) => {
  await expect(page.getByTestId("trash-list-row").filter({ hasText: title })).toHaveCount(0);
});

Then(
  /^the list detail shows "([^"]*)" with the hint "([^"]*)"$/,
  async ({ page }, title: string, hint: string) => {
    const empty = page.getByTestId("list-items-empty");
    await expect(empty).toContainText(title);
    await expect(empty).toContainText(hint);
  },
);

Then("the list detail shows a loading skeleton", async ({ page }) => {
  await expect(page.getByTestId("list-items-skeleton")).toBeVisible();
  releaseHeld(page, ITEMS_HELD_KEY);
});

Then("the status sheet options are announced to assistive technology", async ({ page }) => {
  const sheet = page.getByTestId(STATUS_SHEET_TEST_ID);
  for (const label of SHOPPING_STATUS_LABELS) {
    await expect(sheet.getByRole("button", { name: label, exact: true })).toBeVisible();
  }
});

Then("the list detail has no accessibility violations", async ({ page }) => {
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});
