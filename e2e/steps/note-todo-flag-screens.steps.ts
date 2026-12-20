// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { familyIdNamed } from "../support/factories/calendar-events.js";
import { createNoteAs, setNoteTodoAs } from "../support/factories/notes.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { resolveDueLabel, resolveIsoDueDate } from "../support/relative-due-date.js";
import { ownSessionOf } from "../support/own-session.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Marking a note as to-do and the to-do view on desktop and phone";
const SCREEN_TAG = "@screen:";
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 375, height: 812 };
const TODO_OWNER = "todo";
const SMART_VIEW_ALL = "all";
const TODO_LIST_ROUTE = /\/api\/notes\?.*\btodo=true\b/;
const TODO_LOAD_FAILED = "The to-do list could not be loaded.";
const RETRY_LABEL = "Try again";
const COUNT_ONE = /(?<!\d)1(?!\d)/;

const todoViewUrl = (): string => `${webBaseUrl()}/notes/${TODO_OWNER}/${SMART_VIEW_ALL}`;

const todoCardTitled = (page: Page, title: string): Locator =>
  page.getByTestId("todo-note-card").filter({
    has: page.getByTestId("todo-note-title").filter({ hasText: new RegExp(`^${title}$`) }),
  });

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

const createNoteAsAnna = async (
  world: ScenarioWorld,
  scope: "personal" | "family",
  title: string,
  familyId: string | null,
): Promise<string> => {
  const response = await createNoteAs(
    world.api,
    await ownSessionOf(world),
    { scope, title, content: "", folderId: null },
    familyId,
  );
  expect(response.status, `Anna could not create the note ${title}`).toBe(201);
  return (response.body as { id: string }).id;
};

const markAsTodoAs = async (
  world: ScenarioWorld,
  noteId: string,
  dueOn: string | null,
  familyId: string | null,
): Promise<void> => {
  const response = await setNoteTodoAs(
    world.api,
    await ownSessionOf(world),
    noteId,
    dueOn,
    familyId,
  );
  expect(response.status, "Anna could not mark the note as to-do").toBe(200);
};

Given(
  /^Anna has a personal note "([^"]*)" that is a to-do without an end date$/,
  async ({ world }, title: string) => {
    const id = await createNoteAsAnna(world, "personal", title, null);
    await markAsTodoAs(world, id, null, null);
  },
);

Given(
  /^Anna has a personal note "([^"]*)" that is a to-do with the end date "([^"]*)"$/,
  async ({ world }, title: string, dueOn: string) => {
    const id = await createNoteAsAnna(world, "personal", title, null);
    await markAsTodoAs(world, id, resolveIsoDueDate(dueOn), null);
  },
);

Given(
  /^Anna has a note "([^"]*)" that is a to-do without an end date in the family "([^"]*)"$/,
  async ({ world }, title: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    const id = await createNoteAsAnna(world, "family", title, familyId);
    await markAsTodoAs(world, id, null, familyId);
  },
);

Given("the server fails to list the to-dos", async ({ page }) => {
  await page.route(TODO_LIST_ROUTE, async (route) => {
    await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
});

When("Anna opens the notes folders page on a phone screen", async ({ page }) => {
  await page.setViewportSize(PHONE_VIEWPORT);
  await page.goto(`${webBaseUrl()}/notes`);
});

When("Anna opens the to-do view on a desktop screen", async ({ page }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await page.goto(todoViewUrl());
});

When("Anna opens the to-do view on a phone screen", async ({ page }) => {
  await page.setViewportSize(PHONE_VIEWPORT);
  await page.goto(todoViewUrl());
});

When(
  /^Anna clicks the button "([^"]*)" on the card "([^"]*)"$/,
  async ({ page }, label: string, title: string) => {
    await todoCardTitled(page, title).getByRole("button", { name: label, exact: true }).click();
  },
);

Then("the collections rail shows the To-do entry with a count of 1", async ({ page, $tags }) => {
  await expect(page.getByTestId("rail-todo")).toContainText(COUNT_ONE);
  await captureTaggedScreen(page, $tags);
});

Then("the folders page shows the To-do card with a count of 1", async ({ page, $tags }) => {
  await expect(page.getByTestId("collection-card-todo")).toContainText(COUNT_ONE);
  await captureTaggedScreen(page, $tags);
});

Then(
  /^the to-do list shows the card "([^"]*)" with the due label "([^"]*)"$/,
  async ({ page, $tags }, title: string, label: string) => {
    await expect(todoCardTitled(page, title).getByTestId("todo-note-due")).toHaveText(
      resolveDueLabel(label),
    );
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the to-do list shows the card "([^"]*)" with the owner label "([^"]*)" and the label "([^"]*)"$/,
  async ({ page, $tags }, title: string, owner: string, label: string) => {
    const card = todoCardTitled(page, title);
    await expect(card.getByTestId("todo-note-owner")).toHaveText(owner);
    await expect(card.getByTestId("todo-note-due")).toHaveText(label);
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the to-do view shows the empty message "([^"]*)"$/,
  async ({ page, $tags }, message: string) => {
    await expect(
      page.getByTestId("todo-notes-list").getByText(message, { exact: true }),
    ).toBeVisible();
    await captureTaggedScreen(page, $tags);
  },
);

Then("the to-do view shows an error with a retry button", async ({ page, $tags }) => {
  const error = page.getByTestId("todo-notes-error");
  await expect(error).toContainText(TODO_LOAD_FAILED);
  await expect(error.getByRole("button", { name: RETRY_LABEL, exact: true })).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then(/^the to-do view does not show the card "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(todoCardTitled(page, title)).toHaveCount(0);
});
