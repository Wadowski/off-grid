// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { familyIdNamed } from "../support/factories/calendar-events.js";
import { createFamilyAs } from "../support/factories/files.js";
import { createNoteFolderAs } from "../support/factories/note-folders.js";
import { expectEmptyState } from "../support/expect-empty-state.js";
import { createNoteAs, setNoteFlagAs } from "../support/factories/notes.js";
import type { NotesWorld, StoredFolder, StoredNote } from "../support/factories/types.js";
import { holdResponseUntilReleased } from "../support/hold-response-until-released.js";
import { releaseEveryHeld } from "../support/release-held-get.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";
import { createWebAccount, signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "The desktop notes shell with the collections rail";
const SCREEN_TAG = "@screen:";
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 375, height: 812 };
const PERSONAL_OWNER = "personal";
const ALL_NOTES_FOLDER = "all";
const EDITOR_FIT_TEST_IDS = [
  "note-editor-pane",
  "formatting-toolbar",
  "todo-flag-button",
  "backlinks-chip",
  "note-editor-actions-trigger",
];
const ANNA = "Anna";
const NOTES_RAIL_ROUTE = /\/api\/(notes(\/tags|\/trash)?|note-folders)(\?.*)?$/;
const NOTE_FOLDERS_ROUTE = /\/api\/note-folders(\?.*)?$/;
const SMART_VIEW_TEST_IDS: Record<string, string> = {
  "All Notes": "rail-all-notes",
  Pinned: "rail-pinned",
  Archived: "rail-archived",
  Trash: "rail-trash",
};
const DROPPED_DESIGN_TEXT = ["E2EE Active", "Vault Sync", "Zero-Knowledge"];
const MAX_KEYBOARD_STEPS = 60;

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

const createAnnaFolder = async (
  world: ScenarioWorld,
  name: string,
  parentId: string | null = null,
): Promise<string> => {
  const response = await createNoteFolderAs(world.api, await ownSessionOf(world), {
    scope: "personal",
    parentId,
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

const archiveNoteAs = async (world: ScenarioWorld, title: string): Promise<void> => {
  const note = noteOf(world, title);
  const response = await setNoteFlagAs(
    world.api,
    await ownSessionOf(world),
    note.id,
    "archive",
    true,
  );
  expect(response.status, `Anna could not archive ${title}`).toBe(200);
};

const signInWithoutNotes = async (
  page: Page,
  world: ScenarioWorld,
  name: string,
): Promise<void> => {
  const account = await createWebAccount(world.api, name);
  world.ownAccount = account;
  await signInThroughUi(page, account);
};

const openNotesPage = async (
  page: Page,
  viewport: { width: number; height: number },
): Promise<void> => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}/notes`);
};

const railOf = (page: Page): Locator => page.getByTestId("collections-rail");

const treeItemNamed = (page: Page, name: string): Locator =>
  railOf(page).getByRole("treeitem").filter({ hasText: name });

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

const isFocusedOn = (locator: Locator): Promise<boolean> =>
  locator.evaluate((element) => element === document.activeElement);

const isFocusInside = (container: Locator): Promise<boolean> =>
  container.evaluate((element) => element.contains(document.activeElement));

Given(
  /^I am signed in as "([^"]*)", a regular member with no notes$/,
  async ({ page, world }, name: string) => {
    await signInWithoutNotes(page, world, name);
  },
);

Given(/^Anna has a personal folder "([^"]*)"$/, async ({ world }, name: string) => {
  await createAnnaFolder(world, name);
});

Given(
  /^Anna has a personal folder "([^"]*)" with two notes, one of them archived$/,
  async ({ world }, name: string) => {
    const folderId = await createAnnaFolder(world, name);
    await createAnnaNote(world, "Soup", "", folderId);
    await createAnnaNote(world, "Stew", "", folderId);
    await archiveNoteAs(world, "Stew");
  },
);

Given(
  /^Anna has a personal folder "([^"]*)" with a note "([^"]*)"$/,
  async ({ world }, name: string, title: string) => {
    const folderId = await createAnnaFolder(world, name);
    await createAnnaNote(world, title, "", folderId);
  },
);

Given(
  /^Anna has a personal folder "([^"]*)" with a sub-folder "([^"]*)"$/,
  async ({ world }, name: string, child: string) => {
    const parentId = await createAnnaFolder(world, name);
    await createAnnaFolder(world, child, parentId);
  },
);

Given(
  /^Anna belongs to the family "([^"]*)" with a folder "([^"]*)"$/,
  async ({ world }, family: string, name: string) => {
    const session = await ownSessionOf(world);
    const created = await createFamilyAs(world.api, session, family);
    world.families.push(created);
    const response = await createNoteFolderAs(
      world.api,
      session,
      { scope: "family", parentId: null, name },
      created.id,
    );
    expect(response.status, `Anna could not create the folder ${name} in ${family}`).toBe(201);
    storeFolder(world, name, {
      id: (response.body as { id: string }).id,
      ownerName: ANNA,
      familyId: created.id,
    });
  },
);

Given(/^Anna has a personal note tagged "([^"]*)"$/, async ({ world }, tag: string) => {
  await createAnnaNote(world, "Dinner ideas", tag);
});

Given("the notes collections load slowly", async ({ page }) => {
  await holdResponseUntilReleased(page, {
    key: "notes-collections",
    pattern: NOTES_RAIL_ROUTE,
  });
});

Given("the notes collections fail to load once", async ({ page }) => {
  let failed = false;
  await page.route(NOTE_FOLDERS_ROUTE, async (route) => {
    if (route.request().method() !== "GET" || failed) {
      await route.continue();
      return;
    }
    failed = true;
    await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
});

When("Anna opens the notes page on a desktop screen", async ({ page }) => {
  await openNotesPage(page, DESKTOP_VIEWPORT);
});

When(
  /^Anna opens the notes page on a desktop screen in the (light|dark) theme$/,
  async ({ page }, theme: string) => {
    await page.emulateMedia({ colorScheme: theme === "dark" ? "dark" : "light" });
    await openNotesPage(page, DESKTOP_VIEWPORT);
  },
);

When("Anna opens the notes page on a phone", async ({ page }) => {
  await openNotesPage(page, PHONE_VIEWPORT);
});

When(
  /^Anna opens the note "([^"]*)" in the folder "([^"]*)" on a desktop screen$/,
  async ({ page, world }, title: string, folder: string) => {
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await page.goto(
      `${webBaseUrl()}/notes/${PERSONAL_OWNER}/${folderIdOf(world, folder)}/${noteOf(world, title).id}`,
    );
  },
);

When(
  /^Anna opens the folder "([^"]*)" in the collections rail$/,
  async ({ page }, name: string) => {
    await treeItemNamed(page, name).click();
  },
);

When("Anna reloads the notes page", async ({ page }) => {
  await page.reload();
});

When(
  /^Anna opens the note "([^"]*)" on a desktop screen of (\d+) pixels$/,
  async ({ page, world }, title: string, width: string) => {
    await page.setViewportSize({ width: Number(width), height: DESKTOP_VIEWPORT.height });
    await page.goto(
      `${webBaseUrl()}/notes/${PERSONAL_OWNER}/${ALL_NOTES_FOLDER}/${noteOf(world, title).id}`,
    );
    await expect(page.getByTestId("note-editor-pane")).toBeVisible();
    await expect(
      page.getByTestId("note-title-input").or(page.getByTestId("note-title")),
    ).toBeVisible();
  },
);

When("Anna selects New note in the notes list", async ({ page }) => {
  await page.getByTestId("notes-list-new-note").click();
});

When("Anna selects Retry in the collections rail", async ({ page }) => {
  await railOf(page).getByTestId("rail-retry").click();
});

When(
  /^Anna creates a folder named "([^"]*)" from the New Folder button$/,
  async ({ page, $tags }, name: string) => {
    await railOf(page).getByTestId("rail-new-folder").click();
    const dialog = page.getByTestId("notes-new-folder-dialog");
    await dialog.getByTestId("new-folder-name").fill(name);
    await captureTaggedScreen(page, $tags);
    await dialog.getByTestId("new-folder-submit").click();
  },
);

When("the notes requests finish loading", async ({ page }) => {
  releaseEveryHeld(page);
});

When(
  /^Anna moves through the collections rail with the keyboard to the folder "([^"]*)"$/,
  async ({ page }, name: string) => {
    const target = treeItemNamed(page, name);
    const rail = railOf(page);
    await page.getByTestId("rail-all-notes").focus();
    for (let step = 0; step < MAX_KEYBOARD_STEPS; step += 1) {
      if (await isFocusedOn(target)) {
        return;
      }
      if (await isFocusInside(rail.getByRole("tree"))) {
        await page.keyboard.press("ArrowDown");
      } else {
        await page.keyboard.press("Tab");
      }
    }
    throw new Error(`The keyboard could not reach the folder ${name} in the collections rail.`);
  },
);

When("Anna opens the focused collection with the keyboard", async ({ page }) => {
  await page.keyboard.press("Enter");
});

Then(
  /^the collections rail lists the personal views "([^"]*)", "([^"]*)" and "([^"]*)"$/,
  async ({ page }, first: string, second: string, third: string) => {
    await expect(page.getByTestId("rail-all-notes")).toContainText(first);
    await expect(page.getByTestId("rail-pinned")).toContainText(second);
    await expect(page.getByTestId("rail-archived")).toContainText(third);
  },
);

Then(/^the collections rail lists "([^"]*)"$/, async ({ page, $tags }, name: string) => {
  await expect(railOf(page)).toContainText(name);
  await captureTaggedScreen(page, $tags);
});

Then(
  /^the notes page shows no end-to-end encryption or vault sync text$/,
  async ({ page, $tags }) => {
    for (const text of DROPPED_DESIGN_TEXT) {
      await expect(page.getByText(text, { exact: false })).toHaveCount(0);
    }
    await captureTaggedScreen(page, $tags);
  },
);

Then(/^the collections rail lists the folder "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(treeItemNamed(page, name)).toBeVisible();
});

Then(
  /^the collections rail shows the folder "([^"]*)" with a count of (\d+)$/,
  async ({ page }, name: string, count: string) => {
    await expect(treeItemNamed(page, name)).toContainText(String(count));
  },
);

Then(
  /^the collections rail shows a section for the family "([^"]*)"$/,
  async ({ page, world }, family: string) => {
    await expect(page.getByTestId(`rail-family-${familyIdNamed(world, family)}`)).toBeVisible();
  },
);

Then(
  /^the family section for "([^"]*)" lists the folder "([^"]*)"$/,
  async ({ page, world }, family: string, name: string) => {
    await expect(
      page
        .getByTestId(`rail-family-${familyIdNamed(world, family)}-folders`)
        .getByRole("treeitem")
        .filter({ hasText: name }),
    ).toBeVisible();
  },
);

Then(
  /^the collections rail lists the tag "([^"]*)" with a count of (\d+)$/,
  async ({ page }, tag: string, count: string) => {
    await expect(
      page.getByTestId("rail-tags").getByTestId("rail-tag").filter({ hasText: tag }),
    ).toContainText(String(count));
  },
);

Then(
  /^the collections rail marks "([^"]*)" as the selected collection$/,
  async ({ page }, name: string) => {
    const smartViewTestId = SMART_VIEW_TEST_IDS[name];
    if (smartViewTestId !== undefined) {
      await expect(page.getByTestId(smartViewTestId)).toHaveAttribute("aria-current", "page");
      return;
    }
    await expect(treeItemNamed(page, name)).toHaveAttribute("aria-selected", "true");
  },
);

Then(/^the list pane heading reads "([^"]*)"$/, async ({ page }, heading: string) => {
  await expect(page.getByTestId("notes-list-pane")).toContainText(heading);
});

Then(
  /^the personal section shows the empty state "([^"]*)" with the helper "([^"]*)"$/,
  async ({ page }, title: string, helper: string) => {
    await expectEmptyState(page.getByTestId("rail-personal-empty"), title, helper);
  },
);

Then(/^the tags section shows the line "([^"]*)"$/, async ({ page }, line: string) => {
  await expect(page.getByTestId("rail-tags").getByText(line)).toBeVisible();
});

Then("the collections rail shows a loading skeleton", async ({ page, $tags }) => {
  const skeleton = page.getByTestId("rail-skeleton");
  await expect(skeleton).toBeVisible();
  await expect(skeleton).toHaveAttribute("aria-busy", "true");
  await captureTaggedScreen(page, $tags);
});

Then(/^the collections rail shows the error "([^"]*)"$/, async ({ page }, message: string) => {
  const error = page.getByTestId("rail-personal-error");
  await expect(error.getByRole("alert")).toContainText(message);
});

Then(/^the editor pane shows the note "([^"]*)"$/, async ({ page, world }, title: string) => {
  await expect(page.getByTestId("note-editor-pane")).toHaveAttribute(
    "data-note-id",
    noteOf(world, title).id,
  );
});

Then("the Folders screen is shown", async ({ page }) => {
  await expect(page.getByTestId("notes-folders-page")).toBeVisible();
});

Then("the collections rail is not shown", async ({ page }) => {
  await expect(railOf(page)).toHaveCount(0);
});

Then("the notes list pane is not shown", async ({ page }) => {
  await expect(page.getByTestId("notes-list-pane")).toHaveCount(0);
});

Then("the note editor pane is not shown", async ({ page }) => {
  await expect(page.getByTestId("note-editor-pane")).toHaveCount(0);
});

Then("the notes page does not scroll sideways", async ({ page }) => {
  const scrollsSideways = await page.evaluate<boolean>(
    "document.documentElement.scrollWidth > window.innerWidth",
  );
  expect(scrollsSideways, "the notes page scrolls sideways on a desktop screen").toBe(false);
});

Then(
  "the note editor pane, its toolbar and its header actions are inside the screen",
  async ({ page }) => {
    const outside = await page.evaluate(
      (ids: string[]) =>
        ids.filter((id) => {
          const element = document.querySelector(`[data-testid="${id}"]`);
          if (element === null) {
            return true;
          }
          const box = element.getBoundingClientRect();
          return box.left < 0 || box.right > window.innerWidth;
        }),
      EDITOR_FIT_TEST_IDS,
    );
    expect(outside, "editor elements outside the screen").toEqual([]);
  },
);

Then("the notes page has no accessibility violations", async ({ page }) => {
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});
