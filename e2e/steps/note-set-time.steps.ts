// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  accountOf,
  DESKTOP_VIEWPORT,
  LOAD_TIMEOUT_MS,
  PHONE_VIEWPORT,
} from "../support/event-links-ui.js";
import { eventually } from "../support/eventually.js";
import { listCalendars, type Calendar } from "../support/factories/calendar.js";
import { familyIdNamed, listEventsOf, sessionOf } from "../support/factories/calendar-events.js";
import type { StoredNote } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { Given, When, Then } = createBdd(test);

const PERSONAL_OWNER = "personal";
const ALL_FOLDER = "all";
const LINKS_PATH = "/api/links";
const DESKTOP_SAVE_LABEL = "Create Event";
const PHONE_SAVE_LABEL = "Add";
const TITLE_LABEL = "Title";
const SET_A_TIME_ITEM_ID = "note-action-set-time";
const SET_A_TIME_SHEET_ID = "note-sheet-set-time";
const RETRY_LINK_ID = "new-event-retry-link";

const storedNoteOf = (world: ScenarioWorld, title: string): StoredNote => {
  const note = world.notes?.notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const modalOf = (page: Page) => page.getByTestId("new-event-modal");

const menuItemNamed = (page: Page, label: string) =>
  page.getByRole("menuitem", { name: label, exact: true });

const openNoteEditor = async (page: Page, note: StoredNote): Promise<void> => {
  await page.goto(
    `${webBaseUrl()}/notes/${note.familyId ?? PERSONAL_OWNER}/${ALL_FOLDER}/${note.id}`,
  );
  await expect(page.getByTestId("note-editor-pane")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
};

const openSharedNoteEditor = async (page: Page, world: ScenarioWorld, title: string) => {
  await signInThroughUi(page, accountOf(world, "Cara"));
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await page.goto(`${webBaseUrl()}/notes`);
  await page.getByTestId("rail-shared-with-me").getByRole("link", { name: title }).click();
  await expect(page.getByTestId("note-editor-pane")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
};

const chooseSetTimeOnDesktop = async (page: Page): Promise<void> => {
  await page.getByTestId("note-editor-actions-trigger").click();
  await page.getByTestId(SET_A_TIME_ITEM_ID).click();
};

const chooseSetTimeOnPhone = async (page: Page): Promise<void> => {
  await page.getByTestId("note-editor-actions-trigger").click();
  await expect(page.getByTestId("note-actions-sheet")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await page.getByTestId(SET_A_TIME_SHEET_ID).click();
};

const saveEventTitled = async (page: Page, eventTitle: string, saveLabel: string) => {
  const modal = modalOf(page);
  await expect(modal).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await modal.getByLabel(TITLE_LABEL, { exact: true }).fill(eventTitle);
  await modal.getByRole("button", { name: saveLabel, exact: true }).click();
};

const setTimeOnDesktop = async (
  page: Page,
  world: ScenarioWorld,
  noteTitle: string,
  eventTitle: string,
): Promise<void> => {
  await signInThroughUi(page, accountOf(world, "Anna"));
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await openNoteEditor(page, storedNoteOf(world, noteTitle));
  await chooseSetTimeOnDesktop(page);
  await saveEventTitled(page, eventTitle, DESKTOP_SAVE_LABEL);
};

const setTimeOnPhone = async (
  page: Page,
  world: ScenarioWorld,
  noteTitle: string,
  eventTitle: string,
): Promise<void> => {
  await signInThroughUi(page, accountOf(world, "Anna"));
  await page.setViewportSize(PHONE_VIEWPORT);
  await openNoteEditor(page, storedNoteOf(world, noteTitle));
  await chooseSetTimeOnPhone(page);
  await saveEventTitled(page, eventTitle, PHONE_SAVE_LABEL);
};

const failFirstLinkCreate = async (page: Page): Promise<void> => {
  let failed = false;
  await page.route(
    (url) => url.pathname === LINKS_PATH,
    async (route) => {
      if (route.request().method() !== "POST" || failed) {
        await route.continue();
        return;
      }
      failed = true;
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ code: "unavailable" }),
      });
    },
  );
};

const titlesOfCalendarsWhere = async (
  world: ScenarioWorld,
  matches: (calendar: Calendar) => boolean,
): Promise<string[]> => {
  const session = await sessionOf(world, "Anna");
  const calendars = (await listCalendars(world.api, session)).filter(matches);
  const titles: string[] = [];
  for (const calendar of calendars) {
    const response = await listEventsOf(world.api, session, calendar.id);
    expect(response.status(), "Anna cannot list one of her calendars").toBe(200);
    const body = (await response.json()) as { events: { title: string }[] };
    titles.push(...body.events.map((event) => event.title));
  }
  return titles;
};

const isDefaultPersonalCalendar = (calendar: Calendar): boolean =>
  calendar.familyId === null && calendar.isDefault;

const isDefaultCalendarOfFamily =
  (familyId: string) =>
  (calendar: Calendar): boolean =>
    calendar.familyId === familyId && calendar.isDefault;

const PROJECTION_WAIT = {
  timeout: MEMBER_READY_TIMEOUT_MS,
  interval: MEMBER_READY_INTERVAL_MS,
};

Given(
  /^the link step fails when Anna sets a time for the note "([^"]*)" with the event title "([^"]*)"$/,
  async ({ page, world }, noteTitle: string, eventTitle: string) => {
    await failFirstLinkCreate(page);
    await setTimeOnDesktop(page, world, noteTitle, eventTitle);
    await expect(modalOf(page).getByTestId(RETRY_LINK_ID)).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

When(
  /^Anna sets a time for the note "([^"]*)" with the event title "([^"]*)"$/,
  async ({ page, world }, noteTitle: string, eventTitle: string) => {
    await setTimeOnDesktop(page, world, noteTitle, eventTitle);
    await expect(modalOf(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
  },
);

When(
  /^Anna sets a time for the note "([^"]*)" on her phone with the event title "([^"]*)"$/,
  async ({ page, world }, noteTitle: string, eventTitle: string) => {
    await setTimeOnPhone(page, world, noteTitle, eventTitle);
    await expect(modalOf(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
  },
);

When(
  /^Anna opens the set a time dialog for the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    await signInThroughUi(page, accountOf(world, "Anna"));
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await openNoteEditor(page, storedNoteOf(world, noteTitle));
    await chooseSetTimeOnDesktop(page);
    await expect(modalOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  },
);

When(
  /^Anna retries the link step for the event "([^"]*)"$/,
  async ({ page }, eventTitle: string) => {
    const modal = modalOf(page);
    await expect(modal.getByLabel(TITLE_LABEL, { exact: true })).toHaveValue(eventTitle);
    await modal.getByTestId(RETRY_LINK_ID).click();
    await expect(modal).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
  },
);

When(
  /^Anna opens the more menu of the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    await signInThroughUi(page, accountOf(world, "Anna"));
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await openNoteEditor(page, storedNoteOf(world, noteTitle));
    await page.getByTestId("note-editor-actions-trigger").click();
  },
);

When(
  /^Cara opens the more menu of the shared note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await openSharedNoteEditor(page, world, noteTitle);
    await expect(page.getByTestId("editor-header")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
    await page.getByTestId("note-editor-actions-trigger").click();
  },
);

Then(
  /^Anna sees the action "([^"]*)" in the more menu of the note "([^"]*)"$/,
  async ({ page, world }, label: string, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(menuItemNamed(page, label)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  },
);

Then(
  /^Cara sees no "([^"]*)" action in the more menu of the note "([^"]*)"$/,
  async ({ page, world }, label: string, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(page.getByTestId("note-editor-pane")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
    await expect(page.getByRole("menuitem").first()).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
    await expect(menuItemNamed(page, label)).toHaveCount(0);
  },
);

Then(/^Anna sees the event "([^"]*)" in her calendar$/, async ({ world }, eventTitle: string) => {
  await eventually(
    async () =>
      expect(await titlesOfCalendarsWhere(world, isDefaultPersonalCalendar)).toContain(eventTitle),
    PROJECTION_WAIT,
  );
});

Then(
  /^Anna sees the event "([^"]*)" once in her calendar$/,
  async ({ world }, eventTitle: string) => {
    await eventually(async () => {
      const titles = await titlesOfCalendarsWhere(world, isDefaultPersonalCalendar);
      expect(titles.filter((title) => title === eventTitle)).toHaveLength(1);
    }, PROJECTION_WAIT);
  },
);

Then(
  /^Anna sees the event "([^"]*)" in the family calendar of "([^"]*)"$/,
  async ({ world }, eventTitle: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    await eventually(
      async () =>
        expect(await titlesOfCalendarsWhere(world, isDefaultCalendarOfFamily(familyId))).toContain(
          eventTitle,
        ),
      PROJECTION_WAIT,
    );
  },
);
