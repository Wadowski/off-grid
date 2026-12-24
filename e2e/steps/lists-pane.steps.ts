// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { sessionOf } from "../support/factories/calendar-events.js";
import { createFamilyAs } from "../support/factories/files.js";
import {
  addListItemAs,
  checkListItemAs,
  countListsAs,
  createListAs,
  shareListAs,
  trashListAs,
} from "../support/factories/lists.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import type { ListsWorld, ListTypeName } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { holdResponseUntilReleased } from "../support/hold-response-until-released.js";
import { ownSessionOf } from "../support/own-session.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";
import { ensureSignedIn } from "../support/ensure-signed-in.js";
import { openListsPage } from "../support/list-pages/open-lists-page.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "The desktop lists page with a collections rail and a list cards pane";
const SCREEN_TAG = "@screen:";
const LISTS_ALL_PATH = "/lists/all";
const LISTS_LIST_KEY = "lists-list";
const LISTS_LIST_ROUTE = /\/api\/lists\?/;
const ANNA = "Anna";
const MAX_KEYBOARD_STEPS = 60;
const FIXED_RAIL_TEST_IDS: Record<string, string> = {
  "All lists": "rail-all",
  General: "rail-general",
  Shopping: "rail-shopping",
  Personal: "rail-personal",
  Trash: "rail-trash",
};

const listsOf = (world: ScenarioWorld): ListsWorld => {
  world.lists ??= { lists: {} };
  return world.lists;
};

const listIdOf = (world: ScenarioWorld, title: string): string => {
  const list = listsOf(world).lists[title];
  if (list === undefined) {
    throw new Error(`The list ${title} was not set up in this scenario.`);
  }
  return list.id;
};

const expectCreated = (response: JsonResponse, message: string): string => {
  expect(
    response.status,
    `${message} (status ${response.status}, body ${JSON.stringify(response.body)})`,
  ).toBe(201);
  return (response.body as { id: string }).id;
};

const createPersonalList = async (
  world: ScenarioWorld,
  title: string,
  listType: ListTypeName,
): Promise<string> => {
  const session = await ownSessionOf(world);
  const created = await createListAs(world.api, session, { scope: "personal", title, listType });
  const id = expectCreated(created, `Anna could not create the list ${title}`);
  listsOf(world).lists[title] = { id, title, ownerName: ANNA, familyId: null };
  return id;
};

const addItems = async (
  world: ScenarioWorld,
  listId: string,
  total: number,
  done: number,
): Promise<void> => {
  const session = await ownSessionOf(world);
  for (let index = 1; index <= total; index += 1) {
    const added = await addListItemAs(world.api, session, listId, `Item ${index}`);
    const itemId = expectCreated(added, `Anna could not add item ${index}`);
    if (index <= done) {
      const version = (added.body as { version: number }).version;
      const checked = await checkListItemAs(world.api, session, itemId, version);
      expect(checked.status, `Anna could not check item ${index}`).toBe(200);
    }
  }
};

const familyIdNamed = (world: ScenarioWorld, name: string): string => {
  const family = world.families.find((created) => created.name === name);
  if (family === undefined) {
    throw new Error(`The family ${name} was not set up in this scenario.`);
  }
  return family.id;
};

const railLinkOf = (page: Page, world: ScenarioWorld, name: string): Locator => {
  const rail = page.getByTestId("lists-rail");
  const fixedTestId = FIXED_RAIL_TEST_IDS[name];
  return rail.getByTestId(fixedTestId ?? `rail-family-${familyIdNamed(world, name)}`);
};

const cardTitled = (page: Page, title: string): Locator =>
  page.getByTestId("list-card").filter({
    has: page.getByTestId("list-card-title").filter({ hasText: new RegExp(`^${title}$`) }),
  });

const paneOf = (page: Page): Locator =>
  page.locator('[data-testid="lists-list-pane"], [data-testid="lists-trash-list"]');

const isFocusedOn = (locator: Locator): Promise<boolean> =>
  locator.evaluate((element) => element === document.activeElement);

const captureTaggedScreen = async (page: Page, tags: readonly string[]): Promise<void> => {
  const screenTag = tags.find((tag) => tag.startsWith(SCREEN_TAG));
  if (screenTag === undefined) {
    return;
  }
  await captureScreen(
    page,
    screenTag.slice(SCREEN_TAG.length),
    FEATURE,
    undefined,
    screenOptionsFor(tags),
  );
};

Given(
  /^Anna has a personal shopping list "([^"]*)" with (\d+) of (\d+) items done$/,
  async ({ world }, title: string, done: string, total: string) => {
    const listId = await createPersonalList(world, title, "shopping");
    await addItems(world, listId, Number(total), Number(done));
  },
);

Given(
  /^Anna belongs to the family "([^"]*)" with a general list "([^"]*)"$/,
  async ({ world }, family: string, title: string) => {
    const session = await ownSessionOf(world);
    const created = await createFamilyAs(world.api, session, family);
    world.families.push(created);
    const response = await createListAs(
      world.api,
      session,
      { scope: "family", title, listType: "general" },
      created.id,
    );
    const id = expectCreated(response, `Anna could not create ${title} in ${family}`);
    listsOf(world).lists[title] = { id, title, ownerName: ANNA, familyId: created.id };
    await expect
      .poll(async () => {
        const counts = await countListsAs(world.api, session);
        const families = (counts.body as { families?: { familyId: string }[] }).families ?? [];
        return families.some((entry) => entry.familyId === created.id);
      }, "The lists module did not learn about the family in time")
      .toBe(true);
  },
);

Given(
  /^Anna has a personal general list "([^"]*)" shared with "([^"]*)"$/,
  async ({ world }, title: string, sharee: string) => {
    const listId = await createPersonalList(world, title, "general");
    const recipient = await sessionOf(world, sharee.split(" ")[0] ?? sharee);
    const owner = await ownSessionOf(world);
    await expect
      .poll(
        async () =>
          (
            await shareListAs(world.api, owner, listId, {
              sharedWithUserId: recipient.userId,
              accessType: "view",
            })
          ).status,
        { message: `Anna could not share ${title} with ${sharee}`, timeout: 20_000 },
      )
      .toBe(201);
  },
);

Given(
  /^Anna has a personal general list "([^"]*)" that is not shared$/,
  async ({ world }, title: string) => {
    await createPersonalList(world, title, "general");
  },
);

Given(
  /^Anna has a personal general list "([^"]*)" without items$/,
  async ({ world }, title: string) => {
    await createPersonalList(world, title, "general");
  },
);

Given(/^Anna then has a personal general list "([^"]*)"$/, async ({ world }, title: string) => {
  await createPersonalList(world, title, "general");
});

Given(/^Anna has (\d+) personal general lists$/, async ({ world }, count: string) => {
  for (let index = 1; index <= Number(count); index += 1) {
    await createPersonalList(world, `List ${index}`, "general");
  }
});

Given(/^Anna has a deleted personal general list "([^"]*)"$/, async ({ world }, title: string) => {
  const listId = await createPersonalList(world, title, "general");
  const trashed = await trashListAs(world.api, await ownSessionOf(world), listId);
  expect(trashed.status, `Anna could not delete the list ${title}`).toBe(200);
});

Given("the lists are slow to load", async ({ page }) => {
  await holdResponseUntilReleased(page, { key: LISTS_LIST_KEY, pattern: LISTS_LIST_ROUTE });
});

Given("loading the lists fails once", async ({ page }) => {
  let failed = false;
  await page.route(LISTS_LIST_ROUTE, async (route) => {
    if (route.request().method() !== "GET" || failed) {
      await route.continue();
      return;
    }
    failed = true;
    await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
});

When("Anna opens the lists page on a desktop screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${webBaseUrl()}${LISTS_ALL_PATH}`);
});

When(/^Anna opens the "([^"]*)" collection$/, async ({ page, world }, name: string) => {
  await railLinkOf(page, world, name).click();
});

When(/^Anna opens the card "([^"]*)"$/, async ({ page }, title: string) => {
  await cardTitled(page, title).click();
});

When(/^Anna filters the lists by "([^"]*)"$/, async ({ page }, text: string) => {
  await page.getByTestId("lists-list-filter").fill(text);
});

When("Anna clears the filter", async ({ page }) => {
  await page.getByTestId("lists-list-clear-filter").click();
});

When(/^Anna sorts the lists by "([^"]*)"$/, async ({ page }, option: string) => {
  await page.getByTestId("lists-list-sort").selectOption({ label: option });
});

When("Anna scrolls the lists pane to the end", async ({ page }) => {
  await page.getByTestId("lists-list-end").scrollIntoViewIfNeeded();
});

When(/^Anna chooses "([^"]*)"$/, async ({ page }, label: string) => {
  await paneOf(page).getByRole("button", { name: label }).click();
});

When(/^Anna restores the list "([^"]*)"$/, async ({ page, world }, title: string) => {
  if (!page.url().includes("/lists/trash")) {
    await ensureSignedIn(page, world);
    await openListsPage(page, "/lists/trash");
  }
  const row = page.getByTestId("trash-list-row").filter({ hasText: title });
  await row.getByTestId("trash-list-restore").click();
  await expect(row).toHaveCount(0);
});

When(
  /^Anna opens the card "([^"]*)" with the keyboard$/,
  async ({ page, world }, title: string) => {
    const card = cardTitled(page, title);
    await page.getByTestId("lists-list-filter").focus();
    for (let step = 0; step < MAX_KEYBOARD_STEPS; step += 1) {
      if (await isFocusedOn(card)) {
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(new RegExp(listIdOf(world, title)));
        return;
      }
      await page.keyboard.press("Tab");
    }
    throw new Error(`The keyboard could not reach the card ${title} in the lists pane.`);
  },
);

Then(
  /^the lists pane shows a card for "([^"]*)" with the type "([^"]*)", the label "([^"]*)" and "([^"]*)"$/,
  async ({ page, $tags }, title: string, type: string, label: string, excerpt: string) => {
    const card = cardTitled(page, title);
    await expect(card.getByTestId("list-card-type")).toHaveText(type);
    await expect(card.getByTestId("list-card-label")).toHaveText(label);
    await expect(card.getByTestId("list-card-excerpt")).toHaveText(excerpt);
    await captureTaggedScreen(page, $tags);
  },
);

Then(/^the list card shows the progress "([^"]*)"$/, async ({ page }, progress: string) => {
  await expect(
    page.getByTestId("list-card").first().getByTestId("list-card-progress"),
  ).toContainText(progress);
});

Then("the list card shows the time it was last updated", async ({ page }) => {
  await expect(page.getByTestId("list-card").first().getByTestId("list-card-time")).toHaveText(
    /\S/,
  );
});

Then(
  /^the list card for "([^"]*)" shows the label "([^"]*)"$/,
  async ({ page }, title: string, label: string) => {
    await expect(cardTitled(page, title).getByTestId("list-card-label")).toHaveText(label);
  },
);

Then(
  /^the list card for "([^"]*)" shows the sharing indicator "([^"]*)"$/,
  async ({ page }, title: string, indicator: string) => {
    await expect(cardTitled(page, title).getByTestId("list-card-shared")).toHaveText(indicator);
  },
);

Then(
  /^the list card for "([^"]*)" does not show a sharing indicator$/,
  async ({ page }, title: string) => {
    await expect(cardTitled(page, title).getByTestId("list-card-shared")).toHaveCount(0);
  },
);

Then(
  /^the list card for "([^"]*)" shows "([^"]*)"$/,
  async ({ page }, title: string, text: string) => {
    await expect(cardTitled(page, title).getByTestId("list-card-excerpt")).toHaveText(text);
  },
);

Then(/^the list card for "([^"]*)" shows no progress$/, async ({ page }, title: string) => {
  await expect(cardTitled(page, title).getByTestId("list-card-progress")).toHaveCount(0);
});

Then(/^the lists rail shows (.+)$/, async ({ page, world }, entries: string) => {
  for (const [, name, count] of entries.matchAll(/"([^"]*)" with (\d+)/g)) {
    await expect(railLinkOf(page, world, name ?? "")).toHaveText(
      new RegExp(`${name}\\s*${count}$`),
    );
  }
});

Then(/^the lists pane shows a card for "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(cardTitled(page, title)).toBeVisible();
});

Then(/^the lists pane shows no card for "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(paneOf(page)).toBeVisible();
  await expect(cardTitled(page, title)).toHaveCount(0);
});

Then(
  /^the lists pane shows the cards in the order "([^"]*)", "([^"]*)"$/,
  async ({ page }, first: string, second: string) => {
    await expect(page.getByTestId("list-card-title")).toHaveText([first, second]);
  },
);

Then(/^the lists pane shows (\d+) cards$/, async ({ page }, count: string) => {
  await expect(page.getByTestId("list-card")).toHaveCount(Number(count));
});

Then(/^the lists pane count reads "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(page.getByTestId("lists-list-count")).toHaveText(text);
});

Then(/^the lists pane says "([^"]*)"$/, async ({ page }, message: string) => {
  await expect(paneOf(page).getByText(message, { exact: true })).toBeVisible();
});

Then("the lists pane shows a loading state", async ({ page, $tags }) => {
  await expect(page.getByTestId("lists-list-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the lists sort control is disabled", async ({ page }) => {
  await expect(page.getByTestId("lists-list-sort")).toBeDisabled();
});

Then(/^the lists sort control shows "([^"]*)"$/, async ({ page }, option: string) => {
  await expect(page.getByTestId("lists-list-sort").locator("option:checked")).toHaveText(option);
});

Then(/^the card "([^"]*)" is marked as current$/, async ({ page, $tags }, title: string) => {
  await expect(cardTitled(page, title)).toHaveAttribute("aria-current", /.+/);
  await captureTaggedScreen(page, $tags);
});

Then(/^the address names the list "([^"]*)"$/, async ({ page, world }, title: string) => {
  await expect(page).toHaveURL(new RegExp(listIdOf(world, title)));
});

Then(/^the "([^"]*)" collection is marked as current$/, async ({ page, world }, name: string) => {
  await expect(railLinkOf(page, world, name)).toHaveAttribute("aria-current", /.+/);
});

Then(
  "the lists page has no accessibility violations in the light and dark themes",
  async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      expect(await blockingViolationDescriptions(page), `${colorScheme} theme`).toEqual([]);
    }
  },
);
