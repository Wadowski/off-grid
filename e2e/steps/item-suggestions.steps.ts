// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { accountOf } from "../support/event-links-ui.js";
import { sessionOf } from "../support/factories/calendar-events.js";
import { createFamilyAs } from "../support/factories/files.js";
import { addListItemAs, createListAs, listListItemsAs } from "../support/factories/lists.js";
import type { ListTypeName } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_VIEWPORT = { width: 1440, height: 900 };
const PHONE_VIEWPORT = { width: 375, height: 812 };
const SUGGESTIONS_ROUTE = /\/api\/lists\/[^/]+\/item-suggestions/;
const ANNA_FAMILY_NAME = "Anna's kitchen";
const ADD_FIELD_NAME = "Add an item";
const SCREEN_TAG = "@screen:";

const typedInto = new WeakMap<ScenarioWorld, string>();

const storedListNamed = (world: ScenarioWorld, title: string) => {
  const stored = world.lists?.lists[title];
  if (stored === undefined) {
    throw new Error(`The list ${title} was not set up in this scenario.`);
  }
  return stored;
};

const createPersonalListAs = async (
  world: ScenarioWorld,
  who: string,
  listType: ListTypeName,
  title: string,
): Promise<string> => {
  const session = await sessionOf(world, who);
  const created = await createListAs(world.api, session, { scope: "personal", title, listType });
  expect(created.status, `${who} could not create the list ${title}`).toBe(201);
  const id = (created.body as { id: string }).id;
  (world.lists ??= { lists: {} }).lists[title] = { id, title, ownerName: who, familyId: null };
  return id;
};

const addFieldOf = (page: Page): Locator => page.getByRole("combobox", { name: ADD_FIELD_NAME });

const suggestionsOf = (page: Page): Locator => page.getByTestId("list-item-suggestions");

const suggestionNamed = (page: Page, text: string): Locator =>
  suggestionsOf(page).getByRole("option").filter({ hasText: text });

const typeOnListAs = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  text: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  const session = await sessionOf(world, "Anna");
  await createFamilyAs(world.api, session, ANNA_FAMILY_NAME);
  await signInThroughUi(page, accountOf(world, "Anna"));
  await page.setViewportSize(viewport);
  const list = storedListNamed(world, title);
  await page.goto(`${webBaseUrl()}/lists/all/${encodeURIComponent(list.id)}`);
  const answered = page.waitForResponse((response) => SUGGESTIONS_ROUTE.test(response.url()));
  await addFieldOf(page).fill(text);
  expect((await answered).status(), "The suggestions could not be read").toBe(200);
  typedInto.set(world, list.id);
};

const captureOpenSuggestions = async (
  page: Page,
  tags: readonly string[],
  testInfo: TestInfo,
): Promise<void> => {
  const screenTag = tags.find((tag) => tag.startsWith(SCREEN_TAG));
  if (screenTag === undefined) {
    return;
  }
  await captureScreen(
    page,
    screenTag.slice(SCREEN_TAG.length),
    testInfo.titlePath.at(-2),
    undefined,
    { phone: false },
  );
};

Given(
  /^(Anna|Cara) has a personal (shopping|general) list "([^"]*)" with no items$/,
  async ({ world }, who: string, listType: string, title: string) => {
    await createPersonalListAs(world, who, listType as ListTypeName, title);
  },
);

Given(
  /^Cara has a personal shopping list "([^"]*)" with the item "([^"]*)"$/,
  async ({ world }, title: string, text: string) => {
    const listId = await createPersonalListAs(world, "Cara", "shopping", title);
    const added = await addListItemAs(world.api, await sessionOf(world, "Cara"), listId, text);
    expect(added.status, `Cara could not add ${text}`).toBe(201);
  },
);

When(
  /^Anna types "([^"]*)" as an item on the list "([^"]*)"$/,
  async ({ page, world }, text: string, title: string) => {
    await typeOnListAs(page, world, title, text, DESKTOP_VIEWPORT);
  },
);

When(
  /^Anna types "([^"]*)" as an item on the list "([^"]*)" on a phone$/,
  async ({ page, world }, text: string, title: string) => {
    await typeOnListAs(page, world, title, text, PHONE_VIEWPORT);
  },
);

When(/^Anna chooses the suggestion "([^"]*)"$/, async ({ page, $tags, $test }, text: string) => {
  await expect(suggestionNamed(page, text)).toBeVisible();
  await captureOpenSuggestions(page, $tags, $test.info());
  await suggestionNamed(page, text).click();
});

When(/^Anna taps the suggestion "([^"]*)"$/, async ({ page }, text: string) => {
  await suggestionNamed(page, text).click();
});

When(
  /^Anna taps the button that adds "([^"]*)" as typed$/,
  async ({ page, $tags, $test }, text: string) => {
    const button = page.getByRole("button", { name: `Add “${text}”` });
    await expect(button).toBeVisible();
    await captureOpenSuggestions(page, $tags, $test.info());
    await button.click();
  },
);

When(/^Anna presses Enter once "([^"]*)" is suggested$/, async ({ page }, text: string) => {
  await expect(suggestionNamed(page, text)).toHaveAttribute("aria-selected", "true");
  await addFieldOf(page).press("Enter");
});

When(
  /^Anna moves down to the suggestion "([^"]*)" and presses Enter$/,
  async ({ page }, text: string) => {
    await expect(suggestionNamed(page, text)).toHaveAttribute("aria-selected", "false");
    await addFieldOf(page).press("ArrowDown");
    await expect(suggestionNamed(page, text)).toHaveAttribute("aria-selected", "true");
    await addFieldOf(page).press("Enter");
  },
);

When(/^Anna closes the suggestions for "([^"]*)" with Escape$/, async ({ page }, text: string) => {
  await expect(suggestionNamed(page, text)).toBeVisible();
  await addFieldOf(page).press("Escape");
  await expect(suggestionsOf(page)).toHaveCount(0);
  await expect(addFieldOf(page)).not.toHaveValue("");
});

When("Anna presses Enter in the add field", async ({ page }) => {
  await addFieldOf(page).press("Enter");
});

Then(/^Anna is suggested the item "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(suggestionNamed(page, text)).toBeVisible();
  await expect(addFieldOf(page)).toHaveAttribute("aria-expanded", "true");
});

Then(/^Anna is not suggested the item "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(suggestionNamed(page, text)).toHaveCount(0);
});

Then("Anna is shown no suggestions", async ({ page }) => {
  await expect(suggestionsOf(page)).toHaveCount(0);
  await expect(addFieldOf(page)).toHaveAttribute("aria-expanded", "false");
});

Then(/^the list does not have the item "([^"]*)"$/, async ({ world }, text: string) => {
  const listId = typedInto.get(world);
  if (listId === undefined) {
    throw new Error("Anna has not typed into a list in this scenario.");
  }
  const response = await listListItemsAs(world.api, await sessionOf(world, "Anna"), listId);
  expect(response.status, "The items of the list could not be read").toBe(200);
  const texts = (response.body as { items: { text: string }[] }).items.map((item) => item.text);
  expect(texts).not.toContain(text);
});
