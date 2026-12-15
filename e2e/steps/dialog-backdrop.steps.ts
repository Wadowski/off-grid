// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  createCalendarNamed,
  createTimedEvent,
  eventsState,
  readEvent,
} from "../support/factories/calendar-events.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const DIALOG_TIMEOUT_MS = 10_000;
const BACKDROP_POINT = { x: 5, y: 5 };
const EVENT_PATH_PREFIX = "/calendar/event/";
const EVENT_START_DELAY_MS = 2 * 24 * 60 * 60 * 1000;
const EVENT_DURATION_MS = 60 * 60 * 1000;

const newFolderDialogOf = (page: Page) => page.getByTestId("new-folder-dialog");

const discardDialogOf = (page: Page) => page.getByTestId("discard-changes-dialog");

const noteActionsSheetOf = (page: Page) => page.getByTestId("note-actions-sheet");

const deleteConfirmationOf = (page: Page) => page.getByTestId("delete-event-confirm");

const clickBackdrop = async (page: Page): Promise<void> => {
  await page.mouse.click(BACKDROP_POINT.x, BACKDROP_POINT.y);
};

const noteOf = (world: ScenarioWorld, title: string) => {
  const note = world.notes?.notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const eventStartingSoon = (): Date => {
  const start = new Date(Date.now() + EVENT_START_DELAY_MS);
  start.setUTCMinutes(0, 0, 0);
  return start;
};

const createOwnCalendarEvent = async (world: ScenarioWorld, title: string): Promise<void> => {
  const session = await ownSessionOf(world);
  const calendar = await createCalendarNamed(world.api, session, { name: `${title} calendar` });
  const startsAt = eventStartingSoon();
  const response = await createTimedEvent(world.api, session, calendar.id, {
    title,
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + EVENT_DURATION_MS).toISOString(),
  });
  expect(response.status(), `could not create the event ${title}`).toBe(201);
  const body = (await response.json()) as { id: string };
  const state = eventsState(world);
  state.calendars.push({ name: `${title} calendar`, id: calendar.id, owner: "Anna" });
  state.events.push({ id: body.id, title, creator: "Anna" });
};

const eventIdOf = (world: ScenarioWorld, title: string): string => {
  const event = eventsState(world).events.find((candidate) => candidate.title === title);
  if (event === undefined) {
    throw new Error(`The event ${title} was not set up in this scenario.`);
  }
  return event.id;
};

Given("Anna has a calendar event {string}", async ({ world }, title: string) => {
  await createOwnCalendarEvent(world, title);
});

When("Anna types {string} as the folder name", async ({ page }, name: string) => {
  await newFolderDialogOf(page).getByTestId("new-folder-name").fill(name);
});

When("Anna clicks the backdrop outside the New folder dialog", async ({ page }) => {
  await clickBackdrop(page);
});

When("Anna clicks the backdrop outside the sheet", async ({ page }) => {
  await clickBackdrop(page);
});

When("Anna clicks the backdrop outside the delete confirmation", async ({ page }) => {
  await clickBackdrop(page);
});

When("Anna clicks inside the New folder dialog", async ({ page }) => {
  await newFolderDialogOf(page).getByRole("heading").first().click();
});

When("Anna chooses Keep editing", async ({ page }) => {
  await discardDialogOf(page).getByTestId("discard-changes-keep-editing").click();
});

When("Anna chooses Discard", async ({ page }) => {
  await discardDialogOf(page).getByTestId("discard-changes-confirm").click();
});

When(
  /^Anna opens the actions sheet for the note "([^"]*)" on a phone$/,
  async ({ page, world }, title: string) => {
    const note = noteOf(world, title);
    await page.getByTestId("mobile-tab-bar").getByRole("link", { name: "Notes" }).click();
    await page.getByTestId(`note-item-actions-${note.id}`).first().click();
    await expect(noteActionsSheetOf(page)).toBeVisible({ timeout: DIALOG_TIMEOUT_MS });
  },
);

When(/^Anna opens the event "([^"]*)"$/, async ({ page, world }, title: string) => {
  await page.goto(`${webBaseUrl()}${EVENT_PATH_PREFIX}${eventIdOf(world, title)}`);
  await expect(page.getByRole("button", { name: "Delete event", exact: true })).toBeVisible({
    timeout: DIALOG_TIMEOUT_MS,
  });
});

When("Anna chooses Delete", async ({ page }) => {
  await page.getByRole("button", { name: "Delete event", exact: true }).click();
  await expect(deleteConfirmationOf(page)).toBeVisible({ timeout: DIALOG_TIMEOUT_MS });
});

Then("Anna is asked to discard her changes", async ({ page }) => {
  await expect(discardDialogOf(page)).toBeVisible({ timeout: DIALOG_TIMEOUT_MS });
});

Then("the folder name field shows {string}", async ({ page }, name: string) => {
  await expect(newFolderDialogOf(page).getByTestId("new-folder-name")).toHaveValue(name);
});

Then("the note actions sheet is closed", async ({ page }) => {
  await expect(noteActionsSheetOf(page)).toHaveCount(0, { timeout: DIALOG_TIMEOUT_MS });
});

Then("the delete confirmation is closed", async ({ page }) => {
  await expect(deleteConfirmationOf(page)).toHaveCount(0, { timeout: DIALOG_TIMEOUT_MS });
});

Then(/^the event "([^"]*)" is still on the calendar$/, async ({ world }, title: string) => {
  const session = await ownSessionOf(world);
  const response = await readEvent(world.api, session, eventIdOf(world, title));
  expect(response.status(), `the event ${title} was removed`).toBe(200);
});
