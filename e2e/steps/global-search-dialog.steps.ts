// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type APIRequestContext, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { Session } from "../support/factories/instance-admin.js";
import { eventually } from "../support/eventually.js";
import { ownSessionOf } from "../support/own-session.js";
import {
  createFamilyAs,
  createFolderAs,
  findFolderFrom,
  personalDriveIdAs,
  postAs,
  uploadFileAs,
} from "../support/factories/files.js";
import { createCalendarNamed, createTimedEvent } from "../support/factories/calendar-events.js";
import { addListItemAs, createListAs } from "../support/factories/lists.js";
import { createNoteAs, setNoteFlagAs } from "../support/factories/notes.js";
import { accountSessionOf } from "../support/family-sessions.js";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { webBaseUrl } from "../support/stack.js";
import { createWebAccount, signInThroughUi } from "../support/web-session.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";
import { worldFamilyNamed } from "../support/world-family-named.js";

const { Given, When, Then } = createBdd(test);

const FILES_SEARCH_ROUTE = "**/api/files/search**";
const EVENTS_SEARCH_ROUTE = "**/api/calendar/events**";
const NOTES_SEARCH_PATH = "/api/notes?q=";
const PERSONAL_NOTE_SCOPE = "personal";
const NOTE_ROUTE_PATTERN = /\/notes\/personal\/all\/[^/]+$/;
const SLOW_SEARCH_DELAY_MS = 3000;
const NEXT_WEEK_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const EVENT_START_HOUR_UTC = 10;

const sessions = new WeakMap<ScenarioWorld, Session>();

const sessionOf = async (world: ScenarioWorld): Promise<Session> => {
  const known = sessions.get(world);
  if (known !== undefined) {
    return known;
  }
  const session = await ownSessionOf(world);
  sessions.set(world, session);
  return session;
};

const searchRequestCounts = new WeakMap<Page, number>();
const folderIdsByName = new WeakMap<ScenarioWorld, Map<string, string>>();
const requestsBeforeTab = new WeakMap<Page, number>();

const groupOf = (page: Page, name: string): Locator =>
  searchDialogOf(page).getByRole("group", { name, exact: true });

const optionNamed = (container: Locator, title: string): Locator =>
  container.getByRole("option", { name: new RegExp(title, "i") });

const resultRowsOf = (page: Page): Locator =>
  page.getByTestId("search-results").getByRole("option");

const waitForResults = async (page: Page): Promise<void> => {
  await expect(resultRowsOf(page).first()).toBeVisible();
};

const trackSearchRequests = (page: Page): void => {
  if (searchRequestCounts.has(page)) {
    return;
  }
  searchRequestCounts.set(page, 0);
  page.on("request", (request) => {
    if (
      request.url().includes("/api/files/search") ||
      request.url().includes("/api/calendar/events") ||
      request.url().includes(NOTES_SEARCH_PATH)
    ) {
      searchRequestCounts.set(page, (searchRequestCounts.get(page) ?? 0) + 1);
    }
  });
};

const eventStartingIn = (days: number, hour: number): Date => {
  const start = new Date(Date.now() + days * DAY_MS);
  start.setUTCHours(hour, 0, 0, 0);
  return start;
};

const postEventAt = async (
  api: APIRequestContext,
  session: Session,
  calendarId: string,
  title: string,
  startsAt: Date,
): Promise<void> => {
  const response = await createTimedEvent(api, session, calendarId, {
    title,
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + HOUR_MS).toISOString(),
  });
  if (response.status() !== 201) {
    throw new Error(`The event ${title} could not be created (${response.status()}).`);
  }
};

const firstCalendarIdListedFor = (world: ScenarioWorld, session: Session): Promise<string> =>
  eventually(
    async () => {
      const calendars = await world.api.get("/api/calendars", {
        headers: { authorization: `Bearer ${session.accessToken}` },
      });
      const listed = ((await calendars.json()) as { calendars: { id: string }[] }).calendars;
      const calendarId = listed[0]?.id;
      if (calendarId === undefined) {
        throw new Error("No calendar is listed for the signed-in person.");
      }
      return calendarId;
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );

const createEventAt = async (
  world: ScenarioWorld,
  title: string,
  startsAt: Date,
): Promise<void> => {
  const session = await sessionOf(world);
  const calendarId = await firstCalendarIdListedFor(world, session);
  await postEventAt(world.api, session, calendarId, title, startsAt);
};

const createFamilyCalendarWhenReady = (
  world: ScenarioWorld,
  session: Session,
  family: { id: string; name: string },
): Promise<{ id: string }> =>
  eventually(
    () => createCalendarNamed(world.api, session, { name: family.name, familyId: family.id }),
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );

const uploadFileNamed = async (world: ScenarioWorld, name: string): Promise<void> => {
  const session = await sessionOf(world);
  const driveId = await personalDriveIdAs(world.api, session);
  const response = await uploadFileAs(world.api, session, driveId, {
    name,
    parentId: null,
    body: `Contents of ${name}`,
  });
  if (response.status !== 201) {
    throw new Error(`The file ${name} could not be uploaded (${response.status}).`);
  }
};

const folderNamed = async (world: ScenarioWorld, name: string): Promise<string> => {
  const session = await sessionOf(world);
  const driveId = await personalDriveIdAs(world.api, session);
  const known = folderIdsByName.get(world) ?? new Map<string, string>();
  folderIdsByName.set(world, known);
  const existing = known.get(name);
  if (existing !== undefined) {
    return existing;
  }
  await createFolderAs(world.api, session, driveId, null, name);
  const id = await findFolderFrom(world.api, session, [{ kind: "drive", id: driveId }], name);
  known.set(name, id);
  return id;
};

const createNoteTitled = async (
  api: APIRequestContext,
  session: Session,
  title: string,
): Promise<string> => {
  const response = await createNoteAs(api, session, {
    scope: PERSONAL_NOTE_SCOPE,
    title,
    content: "",
    folderId: null,
  });
  if (response.status !== 201) {
    throw new Error(`The note ${title} could not be created (${response.status}).`);
  }
  return (response.body as { id: string }).id;
};

const trashItem = async (world: ScenarioWorld, id: string): Promise<void> => {
  const session = await sessionOf(world);
  const response = await postAs(world.api, session, `/api/files/${id}/trash`, undefined);
  if (response.status !== 200) {
    throw new Error(`The item could not be moved to the trash (${response.status}).`);
  }
};

const PHONE_VIEWPORT = { width: 390, height: 844 };
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const SHEET_HEIGHT_TOLERANCE_PX = 2;
const SHEET_TOP_GAP_PX = 40;
const OUTSIDE_CLICK_OFFSET_PX = 5;

const searchDialogOf = (page: Page): Locator => page.getByTestId("search-dialog");

const searchFieldOf = (page: Page): Locator =>
  searchDialogOf(page).getByRole("combobox", { name: "Search events, notes, files and lists" });

const headerSearchOf = (page: Page): Locator => page.getByTestId("header-search");

const headerSearchIconOf = (page: Page): Locator => page.getByTestId("header-search-icon");

const searchDialogCloseOf = (page: Page): Locator => page.getByTestId("search-dialog-close");

const openSearchWithShortcut = async (page: Page): Promise<void> => {
  await page.keyboard.press("Control+K");
  await expect(searchDialogOf(page)).toBeVisible();
};

const sheetHeightDifferenceOf = async (page: Page): Promise<number> => {
  const box = await searchDialogOf(page).boundingBox();
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  return Math.abs((box?.height ?? 0) - (viewportHeight - SHEET_TOP_GAP_PX));
};

Given("I am signed in as {string} on a phone", async ({ page, world }, name: string) => {
  const account = await createWebAccount(world.api, name);
  world.ownAccount = account;
  await signInThroughUi(page, account);
  await page.setViewportSize(PHONE_VIEWPORT);
});

Given("I have opened the search dialog", async ({ page }) => {
  await openSearchWithShortcut(page);
});

Given("I have opened the search dialog from the header field", async ({ page }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await headerSearchOf(page).click();
  await expect(searchDialogOf(page)).toBeVisible();
});

Given("I have opened the search sheet", async ({ page }) => {
  await headerSearchIconOf(page).click();
  await expect(searchDialogOf(page)).toBeVisible();
});

When("I press Ctrl+K", async ({ page }) => {
  await page.keyboard.press("Control+K");
});

When("I press Cmd+K", async ({ page }) => {
  await page.keyboard.press("Meta+K");
});

When("I press Escape", async ({ page }) => {
  await page.keyboard.press("Escape");
});

When("I open the search dialog", async ({ page }) => {
  await openSearchWithShortcut(page);
});

When("I tap the search icon in the header", async ({ page }) => {
  await headerSearchIconOf(page).click();
});

When("I click the search field in the header", async ({ page }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await headerSearchOf(page).click();
});

When("I click outside the search dialog", async ({ page }) => {
  const box = await searchDialogOf(page).boundingBox();
  if (box === null) {
    throw new Error("The search dialog must be on screen to click outside it.");
  }
  await page.mouse.click(OUTSIDE_CLICK_OFFSET_PX, OUTSIDE_CLICK_OFFSET_PX);
});

When("I tap the close button", async ({ page }) => {
  await searchDialogCloseOf(page).click();
});

Then("the search dialog opens with the search field focused", async ({ page }) => {
  await expect(searchDialogOf(page)).toBeVisible();
  await expect(searchFieldOf(page)).toBeFocused();
});

Then("the search opens as a full-height sheet with the search field focused", async ({ page }) => {
  await expect(searchDialogOf(page)).toHaveClass(/og-dialog-sheet-full/);
  await expect(searchFieldOf(page)).toBeFocused();
  await expect
    .poll(() => sheetHeightDifferenceOf(page))
    .toBeLessThanOrEqual(SHEET_HEIGHT_TOLERANCE_PX);
});

Then("I see a hint that says what I can search for", async ({ page }) => {
  const hint = page.getByTestId("search-dialog-hint");
  await expect(hint).toBeVisible();
  await expect(hint).toContainText("Find events, notes, files and lists");
});

Then("I see no results", async ({ page }) => {
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

Then("the search dialog closes", async ({ page }) => {
  await expect(searchDialogOf(page)).toHaveCount(0);
});

Then("the search sheet closes", async ({ page }) => {
  await expect(searchDialogOf(page)).toHaveCount(0);
});

Then("the header search field has focus", async ({ page }) => {
  await expect(headerSearchOf(page)).toBeFocused();
});

Given(/^my family has an event "([^"]*)" next week$/, async ({ world }, title: string) => {
  await createEventAt(world, title, eventStartingIn(NEXT_WEEK_DAYS, EVENT_START_HOUR_UTC));
});

Given(/^my family has an event "([^"]*)" last week$/, async ({ world }, title: string) => {
  await createEventAt(world, title, eventStartingIn(-NEXT_WEEK_DAYS, EVENT_START_HOUR_UTC));
});

Given(
  /^my family has (\d+) events that match "([^"]*)" next week$/,
  async ({ world }, count: string, query: string) => {
    for (let index = 1; index <= Number(count); index += 1) {
      await createEventAt(
        world,
        `${query} ${index}`,
        eventStartingIn(NEXT_WEEK_DAYS, EVENT_START_HOUR_UTC),
      );
    }
  },
);

Given(/^I have a file named "([^"]*)"$/, async ({ world }, name: string) => {
  await uploadFileNamed(world, name);
});

Given(
  /^I have (\d+) files that match "([^"]*)"$/,
  async ({ world }, count: string, query: string) => {
    for (let index = 1; index <= Number(count); index += 1) {
      await uploadFileNamed(world, `${query}-${index}.txt`);
    }
  },
);

Given(/^I have a file named "([^"]*)" in the trash$/, async ({ world }, name: string) => {
  const session = await sessionOf(world);
  const driveId = await personalDriveIdAs(world.api, session);
  const response = await uploadFileAs(world.api, session, driveId, {
    name,
    parentId: null,
    body: `Contents of ${name}`,
  });
  expect(response.status, `${name} is uploaded`).toBe(201);
  const id = (response.body as { id: string }).id;
  await trashItem(world, id);
});

Given(/^I have a folder named "([^"]*)" in the trash$/, async ({ world }, name: string) => {
  await trashItem(world, await folderNamed(world, name));
});

Given(
  /^I have a file named "([^"]*)" inside "([^"]*)"$/,
  async ({ world }, fileName: string, folderName: string) => {
    const session = await sessionOf(world);
    const driveId = await personalDriveIdAs(world.api, session);
    const folderId = await folderNamed(world, folderName);
    const response = await uploadFileAs(world.api, session, driveId, {
      name: fileName,
      parentId: folderId,
      body: `Contents of ${fileName}`,
    });
    expect(response.status, `${fileName} is uploaded`).toBe(201);
  },
);

Given(
  /^I have a folder named "([^"]*)" in "([^"]*)"$/,
  async ({ world }, name: string, parent: string) => {
    const session = await sessionOf(world);
    const driveId = await personalDriveIdAs(world.api, session);
    const parentId = await folderNamed(world, parent);
    const response = await postAs(world.api, session, `/api/drives/${driveId}/folders`, {
      parentId,
      name,
    });
    expect(response.status, `${name} is created`).toBe(201);
  },
);

Given(/^I have a note titled "([^"]*)"$/, async ({ world }, title: string) => {
  await createNoteTitled(world.api, await sessionOf(world), title);
});

Given(/^I have an archived note titled "([^"]*)"$/, async ({ world }, title: string) => {
  const session = await sessionOf(world);
  const id = await createNoteTitled(world.api, session, title);
  const response = await setNoteFlagAs(world.api, session, id, "archive", true);
  expect(response.status, `${title} is archived`).toBe(200);
});

Given(
  /^"([^"]*)" has a private note titled "([^"]*)"$/,
  async ({ world }, displayName: string, title: string) => {
    const { session } = await accountSessionOf(world.api, displayName);
    await createNoteTitled(world.api, session, title);
  },
);

Given("the files search is unavailable", async ({ page }) => {
  await page.route(FILES_SEARCH_ROUTE, (route) =>
    route.fulfill({ status: 500, contentType: "application/json", body: "{}" }),
  );
});

Given("the files search becomes available", async ({ page }) => {
  await expect(groupOf(page, "Files").getByRole("button", { name: "Retry" })).toBeVisible();
  await page.unroute(FILES_SEARCH_ROUTE);
});

Given("the events search is slow", async ({ page }) => {
  await page.route(EVENTS_SEARCH_ROUTE, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, SLOW_SEARCH_DELAY_MS));
    await route.continue();
  });
});

Given("I am on the family calendar", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/calendar`);
});

When("I search for {string}", async ({ page }, query: string) => {
  trackSearchRequests(page);
  if (!(await searchDialogOf(page).isVisible())) {
    await openSearchWithShortcut(page);
  }
  await searchFieldOf(page).fill(query);
});

When("I press the down arrow key once", async ({ page }) => {
  await waitForResults(page);
  await searchFieldOf(page).press("ArrowDown");
});

When("I press the down arrow key twice", async ({ page }) => {
  await waitForResults(page);
  await searchFieldOf(page).press("ArrowDown");
  await searchFieldOf(page).press("ArrowDown");
});

When("I press the right arrow key twice", async ({ page }) => {
  await waitForResults(page);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
});

When("I press the right arrow key", async ({ page }) => {
  await waitForResults(page);
  await page.keyboard.press("ArrowRight");
});

When("I press Enter to open the highlighted search result", async ({ page }) => {
  await waitForResults(page);
  await searchFieldOf(page).press("Enter");
});

When("I move focus to the type tabs", async ({ page }) => {
  await searchDialogOf(page).getByRole("tab", { name: /^All/ }).focus();
});

When("I choose the {string} tab", async ({ page }, tab: string) => {
  await waitForResults(page);
  requestsBeforeTab.set(page, searchRequestCounts.get(page) ?? 0);
  await searchDialogOf(page)
    .getByRole("tab", { name: new RegExp(`^${tab}`) })
    .click();
});

When("I choose the folder result {string}", async ({ page }, title: string) => {
  await optionNamed(searchDialogOf(page), title).click();
});

When("I choose the file result {string}", async ({ page }, title: string) => {
  await optionNamed(searchDialogOf(page), title).click();
});

When("I choose the event result {string}", async ({ page }, title: string) => {
  await optionNamed(searchDialogOf(page), title).click();
});

When("I choose the note result {string}", async ({ page }, title: string) => {
  await optionNamed(searchDialogOf(page), title).click();
});

When("I choose {string} in the {string} group", async ({ page }, action: string, group: string) => {
  await groupOf(page, group).getByRole("button", { name: action }).click();
});

Then("I see a group {string} with {string}", async ({ page }, group: string, title: string) => {
  await expect(optionNamed(groupOf(page, group), title)).toBeVisible();
});

Then("the {string} group shows {int} results", async ({ page }, group: string, count: number) => {
  await expect(groupOf(page, group).getByRole("option")).toHaveCount(count);
});

Then("the {string} group offers to show more", async ({ page }, group: string) => {
  await expect(groupOf(page, group).getByRole("button", { name: "Show all" })).toBeVisible();
});

Then("the {string} group count reads {string}", async ({ page }, group: string, label: string) => {
  await expect(groupOf(page, group)).toContainText(label);
});

Then("I see {int} files", async ({ page }, count: number) => {
  await expect(resultRowsOf(page)).toHaveCount(count);
});

Then("I see {string} without a new search being sent", async ({ page }, title: string) => {
  await expect(optionNamed(searchDialogOf(page), title)).toBeVisible();
  expect(searchRequestCounts.get(page)).toBe(requestsBeforeTab.get(page));
});

Then("{string} is listed before {string}", async ({ page }, first: string, second: string) => {
  await expect(resultRowsOf(page)).toHaveCount(2);
  const titles = await resultRowsOf(page).allTextContents();
  expect(titles.findIndex((text) => text.includes(first))).toBeLessThan(
    titles.findIndex((text) => text.includes(second) && !text.includes(first)),
  );
});

Then("I see no result {string}", async ({ page }, title: string) => {
  await expect(optionNamed(searchDialogOf(page), title)).toHaveCount(0);
});

Then(
  "I see a folder result {string} with the path {string}",
  async ({ page }, title: string, path: string) => {
    await expect(optionNamed(searchDialogOf(page), title)).toContainText(path);
  },
);

Then("the Files screen shows the folder {string}", async ({ page }, title: string) => {
  await expect(page).toHaveURL(/\/files\/[^/]+\/folder\/[^/]+$/);
  await expect(
    page.getByRole("navigation", { name: "Folder path" }).locator("[aria-current='page']"),
  ).toHaveText(title);
});

Then("the note {string} opens", async ({ page }, title: string) => {
  await expect(page).toHaveURL(NOTE_ROUTE_PATTERN);
  await expect(page.getByTestId("note-title")).toHaveText(title);
});

Then("the file {string} opens", async ({ page }, title: string) => {
  await expect(page).toHaveURL(/\/files\/[^/]+\/file\/[^/]+/);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

Then("the details of {string} open over the calendar", async ({ page }, title: string) => {
  await expect(page).toHaveURL(/\/calendar\/event\//);
  await expect(page.getByText(title).first()).toBeVisible();
});

Then("I see that nothing matches my search", async ({ page }) => {
  await expect(page.getByTestId("search-empty-state")).toBeVisible();
});

Then("I see no result groups", async ({ page }) => {
  await expect(
    page.locator(
      '[data-testid^="search-group-"]:not([data-testid="search-group-skeleton"]):not([data-testid="search-group-error"]):not([data-testid="search-group-retry"])',
    ),
  ).toHaveCount(0);
});

Then("the {string} group shows an error", async ({ page }, group: string) => {
  await expect(groupOf(page, group).getByTestId("search-group-error")).toBeVisible();
});

Then("the {string} group shows {string}", async ({ page }, group: string, title: string) => {
  await expect(optionNamed(groupOf(page, group), title)).toBeVisible();
});

Then("I see a loading placeholder in the {string} group", async ({ page }, group: string) => {
  await expect(groupOf(page, group).getByTestId("search-group-skeleton")).toBeVisible();
});

Then("{string} is highlighted", async ({ page }, title: string) => {
  await expect(optionNamed(searchDialogOf(page), title)).toHaveAttribute("aria-selected", "true");
});

Then("the {string} tab is selected", async ({ page }, tab: string) => {
  await expect(
    searchDialogOf(page).getByRole("tab", { name: new RegExp(`^${tab}`) }),
  ).toHaveAttribute("aria-selected", "true");
});

Then("the search field is announced as a combobox", async ({ page }) => {
  await expect(searchFieldOf(page)).toHaveAttribute("aria-expanded", "true");
});

Then("the results are announced as a listbox", async ({ page }) => {
  await expect(searchDialogOf(page).getByRole("listbox").first()).toBeVisible();
});

Given(
  /^I am a member of the family "([^"]*)" and the family "([^"]*)"$/,
  async ({ world }, first: string, second: string) => {
    const session = await sessionOf(world);
    for (const name of [first, second]) {
      world.families.push(await createFamilyAs(world.api, session, name));
    }
  },
);

Given(
  /^my family "([^"]*)" has an event "([^"]*)" next week$/,
  async ({ world }, family: string, title: string) => {
    const session = await sessionOf(world);
    const calendar = await createFamilyCalendarWhenReady(
      world,
      session,
      worldFamilyNamed(world, family),
    );
    await postEventAt(
      world.api,
      session,
      calendar.id,
      title,
      eventStartingIn(NEXT_WEEK_DAYS, EVENT_START_HOUR_UTC),
    );
  },
);

Given(
  /^"([^"]*)" has an event "([^"]*)" next week in a family Anna does not belong to$/,
  async ({ world }, person: string, title: string) => {
    const { session } = await accountSessionOf(world.api, person);
    const family = await createFamilyAs(world.api, session, `${person} family`);
    const calendar = await createFamilyCalendarWhenReady(world, session, family);
    await postEventAt(
      world.api,
      session,
      calendar.id,
      title,
      eventStartingIn(NEXT_WEEK_DAYS, EVENT_START_HOUR_UTC),
    );
  },
);

Given(
  /^"([^"]*)" has a file named "([^"]*)" in a drive Anna cannot use$/,
  async ({ world }, person: string, name: string) => {
    const { session } = await accountSessionOf(world.api, person);
    const driveId = await personalDriveIdAs(world.api, session);
    const response = await uploadFileAs(world.api, session, driveId, {
      name,
      parentId: null,
      body: `Contents of ${name}`,
    });
    expect(response.status, `${name} is uploaded`).toBe(201);
  },
);

Given(
  /^"([^"]*)" has a folder named "([^"]*)" in a drive Anna cannot use$/,
  async ({ world }, person: string, name: string) => {
    const { session } = await accountSessionOf(world.api, person);
    const driveId = await personalDriveIdAs(world.api, session);
    await createFolderAs(world.api, session, driveId, null, name);
  },
);

Given(
  /^I have a personal (general|shopping) list "([^"]*)"(?: with the item "([^"]*)")?$/,
  async ({ world }, listType: string, title: string, itemText?: string) => {
    const session = await sessionOf(world);
    const created = await createListAs(world.api, session, {
      scope: "personal",
      title,
      listType: listType as "general" | "shopping",
    });
    expect(created.status, `${title} is created`).toBe(201);
    if (itemText !== undefined) {
      const listId = (created.body as { id: string }).id;
      const added = await addListItemAs(world.api, session, listId, itemText);
      expect(added.status, `${itemText} is added`).toBe(201);
    }
  },
);

When("I open the {string} tab", async ({ page }, tab: string) => {
  await waitForResults(page);
  await searchDialogOf(page)
    .getByRole("tab", { name: new RegExp(`^${tab}`) })
    .click();
});

Then("I see no group {string}", async ({ page }, group: string) => {
  await expect(groupOf(page, group)).toHaveCount(0);
});

Then(
  "I see the result {string} with the caption {string}",
  async ({ page }, title: string, caption: string) => {
    await expect(optionNamed(searchDialogOf(page), title)).toContainText(caption);
  },
);

Then("the open search dialog has no accessibility violations", async ({ page }) => {
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});
