// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { createNoteAs, getNoteAs, patchNoteAs } from "../support/factories/notes.js";
import type { NotesWorld, StoredNote } from "../support/factories/types.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "The to-do view on desktop and phone";
const SCREEN_TAG = "@screen:";
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 375, height: 812 };
const TODO_PATH = "/notes/todo/all";
const MIN_TOUCH_TARGET_PX = 44;
const ANNA = "Anna";
const QUOTED_TEXT = /"([^"]*)"/g;

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  return world.notes;
};

const noteOf = (world: ScenarioWorld, title: string): StoredNote => {
  const note = notesOf(world).notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const quotedItemsOf = (text: string): string[] =>
  Array.from(text.matchAll(QUOTED_TEXT), (match) => match[1] ?? "");

const checklistContentOf = (items: readonly string[]): string =>
  items.map((item) => `- [ ] ${item}`).join("\n");

const todoCardTitled = (page: Page, title: string): Locator =>
  page.getByTestId("todo-note-card").filter({
    has: page.getByTestId("todo-note-title").filter({ hasText: new RegExp(`^${title}$`) }),
  });

const checkboxFor = (card: Locator, item: string): Locator =>
  card.getByRole("checkbox", { name: `Mark "${item}" as done` });

const railOf = (page: Page): Locator => page.getByTestId("collections-rail");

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

const openTodoView = async (page: Page, viewport: { width: number; height: number }) => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${TODO_PATH}`);
  await page
    .locator(
      [
        '[data-testid="todo-note-card"]',
        '[data-testid="notes-list-empty"]',
        '[data-testid="todo-notes-error"]',
      ].join(", "),
    )
    .first()
    .waitFor();
};

Given(
  /^Anna has a personal note "([^"]*)" with the open to-do items (.+)$/,
  async ({ world }, title: string, items: string) => {
    const response = await createNoteAs(world.api, await ownSessionOf(world), {
      scope: "personal",
      title,
      content: checklistContentOf(quotedItemsOf(items)),
      folderId: null,
    });
    expect(response.status, `Anna could not create the note ${title}`).toBe(201);
    notesOf(world).notes[title] = {
      id: (response.body as { id: string }).id,
      familyId: null,
      title,
      ownerName: ANNA,
    };
  },
);

Given(
  /^someone else changes the note "([^"]*)" to the checklist items (.+)$/,
  async ({ world }, title: string, items: string) => {
    const note = noteOf(world, title);
    const session = await ownSessionOf(world);
    const current = await getNoteAs(world.api, session, note.id);
    expect(
      current.status,
      `The note ${title} could not be read before the change (status ${current.status}): ${JSON.stringify(current.body)}`,
    ).toBe(200);
    const response = await patchNoteAs(world.api, session, note.id, {
      expectedVersion: (current.body as { version: number }).version,
      content: checklistContentOf(quotedItemsOf(items)),
    });
    expect(
      response.status,
      `The note ${title} could not be changed (status ${response.status}): ${JSON.stringify(response.body)}`,
    ).toBe(200);
  },
);

When("Anna opens the to-do view on a desktop screen", async ({ page }) => {
  await openTodoView(page, DESKTOP_VIEWPORT);
});

When("Anna opens the to-do view on a phone", async ({ page }) => {
  await openTodoView(page, PHONE_VIEWPORT);
});

When(
  /^Anna ticks the item "([^"]*)" on the card "([^"]*)"$/,
  async ({ page }, item: string, title: string) => {
    await checkboxFor(todoCardTitled(page, title), item).click();
  },
);

When(/^Anna opens the card "([^"]*)" from the to-do list$/, async ({ page }, title: string) => {
  await todoCardTitled(page, title).getByTestId("todo-note-title").click();
});

Then(
  /^the collections rail shows the To-do entry with a count of (\d+)$/,
  async ({ page, $tags }, count: string) => {
    await expect(railOf(page).getByTestId("rail-todo")).toContainText(String(count));
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the to-do list shows the card "([^"]*)" with the owner label "([^"]*)"$/,
  async ({ page }, title: string, owner: string) => {
    await expect(todoCardTitled(page, title).getByTestId("todo-note-owner")).toHaveText(owner);
  },
);

Then(
  /^the card "([^"]*)" shows the progress "([^"]*)"$/,
  async ({ page, $tags }, title: string, progress: string) => {
    await expect(todoCardTitled(page, title)).toContainText(progress);
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the to-do list shows the card "([^"]*)" with the open items "([^"]*)" and "([^"]*)"$/,
  async ({ page }, title: string, first: string, second: string) => {
    const card = todoCardTitled(page, title);
    await expect(card).toBeVisible();
    for (const item of [first, second]) {
      await expect(checkboxFor(card, item)).toBeVisible();
    }
  },
);

Then(
  /^the card "([^"]*)" lists the open items "([^"]*)", "([^"]*)" and "([^"]*)"$/,
  async ({ page }, title: string, first: string, second: string, third: string) => {
    const card = todoCardTitled(page, title);
    for (const item of [first, second, third]) {
      await expect(checkboxFor(card, item)).toBeVisible();
    }
  },
);

Then(/^the card "([^"]*)" shows "([^"]*)"$/, async ({ page }, title: string, text: string) => {
  await expect(todoCardTitled(page, title).getByTestId("todo-note-more")).toHaveText(text);
});

Then(/^the to-do list does not show the card "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(todoCardTitled(page, title)).toHaveCount(0);
});

Then(/^the to-do list says "([^"]*)"$/, async ({ page, $tags }, text: string) => {
  await expect(page.getByTestId("todo-notes-list")).toContainText(text);
  await captureTaggedScreen(page, $tags);
});

Then(/^the notice "([^"]*)" is shown$/, async ({ page }, text: string) => {
  await expect(page.getByText(text)).toBeVisible();
});

Then(
  /^the Folders screen shows the To-do card with a count of (\d+)$/,
  async ({ page, $tags }, count: string) => {
    await expect(page.getByTestId("collection-card-todo")).toContainText(String(count));
    await captureTaggedScreen(page, $tags);
  },
);

Then(/^each open item on the to-do list is at least 44 pixels high$/, async ({ page, $tags }) => {
  const rows = page.locator("li").filter({ has: page.getByTestId("todo-item") });
  const count = await rows.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const box = await rows.nth(index).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET_PX);
  }
  await captureTaggedScreen(page, $tags);
});

Then(
  /^the address shows the note "([^"]*)" in the to-do view$/,
  async ({ page, world }, title: string) => {
    await expect(page).toHaveURL(new RegExp(`${TODO_PATH}/${noteOf(world, title).id}$`));
  },
);
