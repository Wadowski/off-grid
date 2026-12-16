// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { familyIdNamed } from "../support/factories/calendar-events.js";
import { createNoteFolderAs } from "../support/factories/note-folders.js";
import { createNoteAs, listNotesAs, setNoteFlagAs } from "../support/factories/notes.js";
import type { NotesWorld, StoredFolder, StoredNote } from "../support/factories/types.js";
import { holdResponseUntilReleased } from "../support/hold-response-until-released.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "The phone notes screens with the folders and the folder list";
const SCREEN_TAG = "@screen:";
const PHONE_VIEWPORT = { width: 375, height: 812 };
const TABLET_VIEWPORT = { width: 760, height: 1180 };
const RESTING_BAR_MAX_GAP_PX = 48;
const COLLECTION_CARD_SELECTOR = '[data-testid^="collection-card-"]';
const PERSONAL_OWNER = "personal";
const ANNA = "Anna";
const ALL_NOTES_NAME = "All Notes";
const ALL_NOTES_SEGMENT = "all";
const CARD_TEST_IDS: Record<string, string> = {
  "All Notes": "collection-card-all",
  Pinned: "collection-card-pinned",
};
const ROW_TEST_IDS: Record<string, string> = {
  Archived: "folders-row-archived",
  Trash: "folders-row-trash",
};
const FOLDER_NOTES_ROUTE = /\/api\/notes\?(?:.*&)?folderId=/;
const NOTE_ROW_SELECTOR = '[data-testid^="note-row-"]';
const NOTE_GRID_CARD_SELECTOR = '[data-testid^="note-grid-card-"]';
const NOTES_VIEW_PREFERENCE_KEY = "offgrid.notes.view-mode";
const FOLDER_LIST_HEADER_TEST_ID = "folder-list-header";
const VIEW_GROUP_NAME = "View";

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  world.notes.folders ??= {};
  return world.notes;
};

const folderIdOf = (world: ScenarioWorld, name: string): string => {
  const folder = notesOf(world).folders?.[name];
  if (folder === undefined) {
    throw new Error(`The folder ${name} was not set up in this scenario.`);
  }
  return folder.id;
};

const noteOf = (world: ScenarioWorld, title: string): StoredNote => {
  const note = notesOf(world).notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const storeFolder = (world: ScenarioWorld, name: string, folder: StoredFolder): void => {
  notesOf(world).folders = { ...notesOf(world).folders, [name]: folder };
};

const createAnnaFolder = async (world: ScenarioWorld, name: string): Promise<string> => {
  const response = await createNoteFolderAs(world.api, await ownSessionOf(world), {
    scope: "personal",
    parentId: null,
    name,
  });
  expect(response.status, `Anna could not create the folder ${name}`).toBe(201);
  const id = (response.body as { id: string }).id;
  storeFolder(world, name, { id, ownerName: ANNA, familyId: null });
  return id;
};

const createAnnaNote = async (
  world: ScenarioWorld,
  title: string,
  content: string,
  folderId: string | null = null,
): Promise<string> => {
  const response = await createNoteAs(world.api, await ownSessionOf(world), {
    scope: "personal",
    title,
    content,
    folderId,
  });
  expect(response.status, `Anna could not create the note ${title}`).toBe(201);
  const id = (response.body as { id: string }).id;
  notesOf(world).notes[title] = { id, title, ownerName: ANNA, familyId: null };
  return id;
};

const pinAnnaNote = async (world: ScenarioWorld, title: string): Promise<void> => {
  const response = await setNoteFlagAs(
    world.api,
    await ownSessionOf(world),
    noteOf(world, title).id,
    "pin",
    true,
  );
  expect(response.status, `Anna could not pin ${title}`).toBe(200);
};

const checklistContent = (items: readonly { text: string; done: boolean }[]): string =>
  items.map((item) => `- [${item.done ? "x" : " "}] ${item.text}`).join("\n");

const openNotesOnViewport = async (
  page: Page,
  viewport: { width: number; height: number },
  theme?: string,
): Promise<void> => {
  if (theme !== undefined) {
    await page.emulateMedia({ colorScheme: theme === "dark" ? "dark" : "light" });
  }
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}/notes`);
};

const openNotesPhone = (page: Page, theme?: string): Promise<void> =>
  openNotesOnViewport(page, PHONE_VIEWPORT, theme);

const segmentOf = (world: ScenarioWorld, name: string): string =>
  name === ALL_NOTES_NAME ? ALL_NOTES_SEGMENT : folderIdOf(world, name);

const openFolderOnViewport = async (
  page: Page,
  world: ScenarioWorld,
  name: string,
  viewport: { width: number; height: number },
  theme?: string,
): Promise<void> => {
  if (theme !== undefined) {
    await page.emulateMedia({ colorScheme: theme === "dark" ? "dark" : "light" });
  }
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}/notes/${PERSONAL_OWNER}/${segmentOf(world, name)}`);
};

const openFolderOnPhone = (
  page: Page,
  world: ScenarioWorld,
  name: string,
  theme?: string,
): Promise<void> => openFolderOnViewport(page, world, name, PHONE_VIEWPORT, theme);

const listOf = (page: Page): Locator => page.getByTestId("mobile-folder-list");

const FOLDER_COUNT_TO_SCROLL = 20;
const TAB_BAR_TEST_ID = "mobile-tab-bar";
const FOLDERS_ACTION_BAR_TEST_ID = "folders-accessory-bar";
const LIST_ACTION_BAR_TEST_ID = "list-accessory-bar";
const LAST_FOLDERS_ROW_TEST_ID = "folders-row-trash";
const FILTER_BUTTON_TEST_ID = "list-filters";
const FILTERS_SHEET_TEST_ID = "notes-filters-sheet";
const SORT_TRIGGER_TEST_ID = "notes-sort-trigger";

const verticalEdgesOf = async (
  locator: Locator,
  description: string,
): Promise<{ top: number; bottom: number }> => {
  const box = await locator.boundingBox();
  expect(box, `${description} is not rendered`).not.toBeNull();
  const top = box?.y ?? 0;
  return { top, bottom: top + (box?.height ?? 0) };
};

const boxEdgesOf = async (
  locator: Locator,
  description: string,
): Promise<{ top: number; bottom: number; left: number; right: number }> => {
  const box = await locator.boundingBox();
  expect(box, `${description} is not rendered`).not.toBeNull();
  const left = box?.x ?? 0;
  const top = box?.y ?? 0;
  return {
    top,
    bottom: top + (box?.height ?? 0),
    left,
    right: left + (box?.width ?? 0),
  };
};

const expectAboveTabBar = async (page: Page, bar: Locator, description: string): Promise<void> => {
  const barEdges = await verticalEdgesOf(bar, description);
  const tabBarEdges = await verticalEdgesOf(
    page.getByTestId(TAB_BAR_TEST_ID),
    "the bottom navigation bar",
  );
  expect(barEdges.bottom, `${description} overlaps the bottom navigation bar`).toBeLessThanOrEqual(
    tabBarEdges.top,
  );
};

const noteRowsOf = (page: Page): Locator => listOf(page).locator(NOTE_ROW_SELECTOR);

const expectRestingAboveTabBar = async (
  page: Page,
  bar: Locator,
  description: string,
): Promise<void> => {
  await expectAboveTabBar(page, bar, description);
  const barEdges = await verticalEdgesOf(bar, description);
  const tabBarEdges = await verticalEdgesOf(
    page.getByTestId(TAB_BAR_TEST_ID),
    "the bottom navigation bar",
  );
  expect(
    tabBarEdges.top - barEdges.bottom,
    `${description} does not rest at the bottom of the visible area`,
  ).toBeLessThanOrEqual(RESTING_BAR_MAX_GAP_PX);
};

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

Given(/^Anna has a personal folder "([^"]*)" with two notes$/, async ({ world }, name: string) => {
  const folderId = await createAnnaFolder(world, name);
  await createAnnaNote(world, "Soup", "", folderId);
  await createAnnaNote(world, "Stew", "", folderId);
});

Given(
  /^Anna has a personal folder "([^"]*)" with the note "([^"]*)"$/,
  async ({ world }, name: string, title: string) => {
    const folderId = await createAnnaFolder(world, name);
    await createAnnaNote(world, title, "", folderId);
  },
);

Given(
  /^Anna has a personal folder "([^"]*)" with the notes "([^"]*)" and "([^"]*)"(?: in that order)?$/,
  async ({ world }, name: string, first: string, second: string) => {
    const folderId = await createAnnaFolder(world, name);
    await createAnnaNote(world, first, "", folderId);
    await createAnnaNote(world, second, "", folderId);
  },
);

Given(/^Anna has a personal note "([^"]*)" that is pinned$/, async ({ world }, title: string) => {
  await createAnnaNote(world, title, "");
  await pinAnnaNote(world, title);
});

Given(
  /^Anna has a pinned personal note "([^"]*)" in the folder "([^"]*)" with three to-dos, two of them done$/,
  async ({ world }, title: string, folder: string) => {
    const content = checklistContent([
      { text: "Buy mince", done: true },
      { text: "Boil pasta", done: true },
      { text: "Bake", done: false },
    ]);
    await createAnnaNote(world, title, content, folderIdOf(world, folder));
    await pinAnnaNote(world, title);
  },
);

Given(
  /^Anna has a personal note "([^"]*)" tagged "([^"]*)"$/,
  async ({ world }, title: string, tag: string) => {
    await createAnnaNote(world, title, tag);
  },
);

Given(/^Anna has a personal note "([^"]*)" without a tag$/, async ({ world }, title: string) => {
  await createAnnaNote(world, title, "");
});

Given("Anna has enough personal folders to scroll the Folders screen", async ({ world }) => {
  const names = Array.from(
    { length: FOLDER_COUNT_TO_SCROLL },
    (_unused, index) => `Folder ${index + 1}`,
  );
  await Promise.all(names.map((name) => createAnnaFolder(world, name)));
});

Given("the folder notes load slowly", async ({ page }) => {
  await holdResponseUntilReleased(page, {
    key: "folder-notes",
    pattern: FOLDER_NOTES_ROUTE,
  });
});

Given("the next folder notes request fails", async ({ page }) => {
  let failed = false;
  await page.route(FOLDER_NOTES_ROUTE, async (route) => {
    if (route.request().method() !== "GET" || failed) {
      await route.continue();
      return;
    }
    failed = true;
    await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
});

When(
  /^Anna opens the notes page on a phone in the (light|dark) theme$/,
  async ({ page }, theme: string) => {
    await openNotesPhone(page, theme);
  },
);

When(
  /^Anna opens the folder "([^"]*)" on the Folders screen$/,
  async ({ page, world }, name: string) => {
    await page.getByTestId(`folder-row-${folderIdOf(world, name)}`).click();
  },
);

When(/^Anna opens the folder "([^"]*)" on a phone$/, async ({ page, world }, name: string) => {
  await openFolderOnPhone(page, world, name);
});

When(
  /^Anna opens the folder "([^"]*)" on a phone in the (light|dark) theme$/,
  async ({ page, world }, name: string, theme: string) => {
    await openFolderOnPhone(page, world, name, theme);
  },
);

When("Anna opens the notes page on a tablet", async ({ page }) => {
  await openNotesOnViewport(page, TABLET_VIEWPORT);
});

When(/^Anna opens the folder "([^"]*)" on a tablet$/, async ({ page, world }, name: string) => {
  await openFolderOnViewport(page, world, name, TABLET_VIEWPORT);
});

When("Anna goes back to the Folders screen", async ({ page }) => {
  await page.getByTestId("folder-list-back").click();
});

When(/^Anna searches the folder for "([^"]*)"$/, async ({ page }, text: string) => {
  await page.getByTestId("note-search-input").fill(text);
});

When(
  /^Anna (selects|deselects) the tag pill "#([^"]*)"$/,
  async ({ page }, _verb: string, tag: string) => {
    await page.getByTestId(`note-tag-pill-${tag}`).click();
  },
);

When("Anna sorts the notes by oldest created", async ({ page }) => {
  await page.getByTestId("notes-sort-trigger").click();
  await page.getByTestId("sort-option-created-asc").click();
});

When("Anna opens the sort options from the sort label", async ({ page }) => {
  await page.getByTestId("notes-sort-trigger").click();
});

Then(/^the sort options show "([^"]*)" as the marked option$/, async ({ page }, label: string) => {
  const markedOption = page
    .getByTestId("notes-sort-menu")
    .getByRole("menuitem")
    .filter({ has: page.locator('[data-icon="radio_button_checked"]') });
  await expect(markedOption).toContainText(label);
});

Then(/^the sort label shows "([^"]*)"$/, async ({ page }, label: string) => {
  await expect(page.getByTestId("notes-sort-trigger")).toContainText(label);
});

Then(
  /^the notes header has one sort control labelled "([^"]*)" with no more options icon$/,
  async ({ page }, label: string) => {
    const sortControl = page.getByTestId("notes-sort-trigger");
    await expect(sortControl).toHaveCount(1);
    await expect(sortControl).toContainText(label);
    await expect(sortControl.locator('[data-icon="more_vert"]')).toHaveCount(0);
  },
);

When("Anna opens the filters from the filter button", async ({ page }) => {
  await page.getByTestId(FILTER_BUTTON_TEST_ID).click();
});

Then("the filter button is in the same row as the sort control", async ({ page }) => {
  const filterEdges = await boxEdgesOf(
    page.getByTestId(FILTER_BUTTON_TEST_ID),
    "the filter button",
  );
  const sortEdges = await boxEdgesOf(page.getByTestId(SORT_TRIGGER_TEST_ID), "the sort control");
  const sharesRow = filterEdges.top < sortEdges.bottom && sortEdges.top < filterEdges.bottom;
  expect(sharesRow, "the filter button is not in the same row as the sort control").toBe(true);
  expect(
    filterEdges.left,
    "the filter button is not placed after the sort control",
  ).toBeGreaterThanOrEqual(sortEdges.right);
});

Then("the folder list action bar has no filter button", async ({ page }) => {
  await expect(
    page.getByTestId(LIST_ACTION_BAR_TEST_ID).getByTestId(FILTER_BUTTON_TEST_ID),
  ).toHaveCount(0);
});

Then("the folder list shows no filter button", async ({ page }) => {
  await expect(page.getByTestId(FILTER_BUTTON_TEST_ID)).toHaveCount(0);
});

Then("the filters sheet is shown", async ({ page }) => {
  await expect(page.getByTestId(FILTERS_SHEET_TEST_ID)).toBeVisible();
});

When("Anna switches the notes to the grid view", async ({ page }) => {
  await page.getByLabel("Grid view").click();
});

Given("Anna prefers the list view", async ({ page }) => {
  await page.addInitScript((key: string) => {
    if (window.localStorage.getItem(key) === null) {
      window.localStorage.setItem(key, JSON.stringify("list"));
    }
  }, NOTES_VIEW_PREFERENCE_KEY);
});

When("Anna switches the notes to the list view", async ({ page }) => {
  await page.getByLabel("List view").click();
});

When("Anna scrolls the Folders screen to the end", async ({ page }) => {
  await expect(page.getByTestId(LAST_FOLDERS_ROW_TEST_ID)).toBeVisible();
  await page.mouse.move(PHONE_VIEWPORT.width / 2, PHONE_VIEWPORT.height / 2);
  await page.mouse.wheel(0, 10_000);
  await expect(page.getByTestId(LAST_FOLDERS_ROW_TEST_ID)).toBeInViewport();
});

When("Anna selects New note", async ({ page }) => {
  await page.getByTestId("list-compose").click();
});

When("Anna selects New note on the Folders screen", async ({ page }) => {
  await page.getByTestId("folders-compose").click();
});

When("Anna selects Retry on the folder list", async ({ page }) => {
  await page.getByTestId("folder-list-retry").click();
});

Then(
  /^the Folders screen shows the empty state "([^"]*)" under "Personal"$/,
  async ({ page, $tags }, title: string) => {
    await expect(page.getByTestId("folders-empty-personal")).toContainText(title);
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the empty state under "Personal" offers the action "([^"]*)"$/,
  async ({ page }, label: string) => {
    await expect(page.getByTestId("folders-empty-personal-action")).toHaveText(label);
  },
);

When(
  /^Anna taps New folder in the empty state under "Personal"$/,
  async ({ page }) => {
    await page.getByTestId("folders-empty-personal-action").click();
  },
);

Then(
  /^the Folders screen lists the personal folder "([^"]*)" with a count of (\d+)$/,
  async ({ page, world }, name: string, count: string) => {
    const row = page.getByTestId(`folder-row-${folderIdOf(world, name)}`);
    await expect(row).toBeVisible();
    await expect(row).toContainText(String(count));
  },
);

Then(
  /^the Folders screen lists the family "([^"]*)" with the folder "([^"]*)"$/,
  async ({ page, world, $tags }, family: string, name: string) => {
    const section = page.getByTestId(`folders-section-${familyIdNamed(world, family)}`);
    await expect(section.getByTestId(`folder-row-${folderIdOf(world, name)}`)).toBeVisible();
    await captureTaggedScreen(page, $tags);
  },
);

Then(
  /^the Folders screen shows the (All Notes|Pinned) card with a count of (\d+)$/,
  async ({ page }, name: string, count: string) => {
    const card = page.getByTestId(CARD_TEST_IDS[name] ?? "");
    await expect(card).toBeVisible();
    await expect(card).toContainText(String(count));
  },
);

Then(/^the Folders screen shows the (Archived|Trash) row$/, async ({ page }, name: string) => {
  await expect(page.getByTestId(ROW_TEST_IDS[name] ?? "")).toBeVisible();
});

Then(/^the folder list title reads "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(listOf(page).getByText(title, { exact: true }).first()).toBeVisible();
});

Then(/^the folder list subtitle reads "([^"]*)"$/, async ({ page }, subtitle: string) => {
  await expect(listOf(page).getByText(subtitle, { exact: true })).toBeVisible();
});

Then(
  /^the folder list shows the pinned note "([^"]*)" with the progress "([^"]*)"$/,
  async ({ page }, title: string, progress: string) => {
    const pinned = page.getByTestId("pinned-section");
    await expect(pinned).toContainText(title);
    await expect(pinned).toContainText(progress);
  },
);

Then(/^the recent notes list shows "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(page.getByTestId("recent-notes-section")).toContainText(title);
});

Then(/^the recent notes list does not show "([^"]*)"$/, async ({ page }, title: string) => {
  const recent = page.getByTestId("recent-notes-section");
  await expect(recent).toBeVisible();
  await expect(recent).not.toContainText(title);
});

Then(/^the folder list shows only the note "([^"]*)"$/, async ({ page, $tags }, title: string) => {
  const rows = noteRowsOf(page);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(title);
  await captureTaggedScreen(page, $tags);
});

Then(/^the folder list shows the note "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(noteRowsOf(page).filter({ hasText: title })).toHaveCount(1);
});

Then(
  /^the date of the note "([^"]*)" does not overlap its actions button$/,
  async ({ page }, title: string) => {
    const row = noteRowsOf(page).filter({ hasText: title });
    await expect(row).toHaveCount(1);
    const rowFrame = row.locator("xpath=..");
    const date = await boxEdgesOf(
      row.locator('[data-testid^="note-date-"]'),
      `the date of the note "${title}"`,
    );
    const actionsButton = await boxEdgesOf(
      rowFrame.getByTestId(/^note-item-actions-/),
      `the actions button of the note "${title}"`,
    );
    const datesOverlapActions =
      date.left < actionsButton.right &&
      actionsButton.left < date.right &&
      date.top < actionsButton.bottom &&
      actionsButton.top < date.bottom;
    expect(datesOverlapActions, `the date of "${title}" overlaps its actions button`).toBe(false);
  },
);

Then(/^the folder list shows the line "([^"]*)"$/, async ({ page, $tags }, line: string) => {
  await expect(page.getByTestId("folder-list-empty")).toContainText(line);
  await captureTaggedScreen(page, $tags);
});

Then(
  /^the folder list shows "([^"]*)" before "([^"]*)"$/,
  async ({ page }, first: string, second: string) => {
    const rows = noteRowsOf(page);
    await expect(rows.nth(0)).toContainText(first);
    await expect(rows.nth(1)).toContainText(second);
  },
);

Then(
  /^the folder list shows the notes "([^"]*)" and "([^"]*)"$/,
  async ({ page }, first: string, second: string) => {
    const rows = noteRowsOf(page);
    await expect(rows).toHaveCount(2);
    await expect(rows.filter({ hasText: first })).toHaveCount(1);
    await expect(rows.filter({ hasText: second })).toHaveCount(1);
  },
);

Then("the recent notes are shown as cards", async ({ page }) => {
  await expect(
    page.getByTestId("recent-notes-section").locator(NOTE_GRID_CARD_SELECTOR).first(),
  ).toBeVisible();
});

Then("the recent notes are shown as rows", async ({ page }) => {
  await expect(
    page.getByTestId("recent-notes-section").locator(NOTE_ROW_SELECTOR).first(),
  ).toBeVisible();
});

Then("the view toggle is in the folder list header", async ({ page }) => {
  await expect(
    page.getByTestId(FOLDER_LIST_HEADER_TEST_ID).getByRole("group", { name: VIEW_GROUP_NAME }),
  ).toBeVisible();
});

Then("the sort control row has no view toggle", async ({ page }) => {
  await expect(listOf(page).getByRole("group", { name: VIEW_GROUP_NAME })).toHaveCount(1);
  await expect(
    page.getByTestId(FOLDER_LIST_HEADER_TEST_ID).getByRole("group", { name: VIEW_GROUP_NAME }),
  ).toHaveCount(1);
});

Then(/^the new note opens in the folder "([^"]*)"$/, async ({ page, world }, folder: string) => {
  const folderId = folderIdOf(world, folder);
  await expect(page).toHaveURL(new RegExp(`/notes/${PERSONAL_OWNER}/${folderId}/[^/?#]+`));
});

Then(/^the new note is saved in the folder "([^"]*)"$/, async ({ world }, folder: string) => {
  const notes = await listNotesAs(world.api, await ownSessionOf(world), {
    scope: PERSONAL_OWNER,
    folderId: folderIdOf(world, folder),
  });
  expect(notes.length, `No note was saved in the folder ${folder}`).toBe(1);
});

Then("the folder list shows a loading skeleton", async ({ page, $tags }) => {
  const skeleton = page.getByTestId("folder-list-skeleton");
  await expect(skeleton).toBeVisible();
  await expect(skeleton).toHaveAttribute("aria-busy", "true");
  await captureTaggedScreen(page, $tags);
});

Then(/^the folder list shows the error "([^"]*)"$/, async ({ page }, message: string) => {
  await expect(page.getByTestId("folder-list-error")).toContainText(message);
});

Then("the Folders screen action bar is above the bottom navigation bar", async ({ page }) => {
  await expectAboveTabBar(
    page,
    page.getByTestId(FOLDERS_ACTION_BAR_TEST_ID),
    "the Folders screen action bar",
  );
});

Then("the folder list action bar is above the bottom navigation bar", async ({ page }) => {
  await expectAboveTabBar(
    page,
    page.getByTestId(LIST_ACTION_BAR_TEST_ID),
    "the folder list action bar",
  );
});

Then("the Folders screen action bar rests at the bottom of the visible area", async ({ page }) => {
  await expectRestingAboveTabBar(
    page,
    page.getByTestId(FOLDERS_ACTION_BAR_TEST_ID),
    "the Folders screen action bar",
  );
});

Then("the folder list action bar rests at the bottom of the visible area", async ({ page }) => {
  await expectRestingAboveTabBar(
    page,
    page.getByTestId(LIST_ACTION_BAR_TEST_ID),
    "the folder list action bar",
  );
});

Then(
  "the Folders screen collection cards are laid out in more than two columns",
  async ({ page }) => {
    await expect(page.getByTestId(CARD_TEST_IDS["All Notes"] ?? "")).toBeVisible();
    const cards = await page.locator(COLLECTION_CARD_SELECTOR).all();
    const cardLefts = await Promise.all(
      cards.map(async (card) => (await boxEdgesOf(card, "a Folders screen collection card")).left),
    );
    const columnLefts = new Set(cardLefts.map((left) => Math.round(left)));
    expect(columnLefts.size, "the collection cards do not spread over the width").toBeGreaterThan(
      2,
    );
  },
);

Then("the Folders screen has no accessibility violations", async ({ page }) => {
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});

Then("the folder list has no accessibility violations", async ({ page }) => {
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});
