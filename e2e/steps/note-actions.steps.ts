// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { familyIdNamed } from "../support/factories/calendar-events.js";
import { createFamilyOfOwn } from "../support/factories/family-of-own.js";
import { shareNoteAs } from "../support/factories/note-shares.js";
import {
  createNoteAs,
  getNoteAs,
  listNoteTrashAs,
  listNotesAs,
} from "../support/factories/notes.js";
import { listNoteFoldersAs } from "../support/factories/note-folders.js";
import { signedInPerson } from "../support/factories/notifications.js";
import type { StoredFolder, StoredNote } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const ANNA = "Anna";
const BEN = "Ben";
const PERSONAL = "personal";
const ALL_VIEW = "all";
const ARCHIVED_VIEW = "archived";
const TRASH_VIEW = "trash";
const SHARED_OWNER = "shared";
const FOLDERS_SCREEN_PATH = "/notes";
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 375, height: 812 };
const EXPECT_TIMEOUT_MS = 15_000;
const FAILED_ACTION_TEXT = "Could not do that. Try again.";
const CANNOT_BE_UNDONE_TEXT = "This cannot be undone";
const DUPLICATE_FOLDER_TEXT = "A file or folder with this name already exists here.";
const TODO_STATE_TIMEOUT_MS = 10_000;

const signedInPages = new WeakSet<Page>();

const personOf = (world: ScenarioWorld, name: string) => {
  const person = world.people?.[name];
  if (person === undefined) {
    throw new Error(`${name} is not signed up in this scenario.`);
  }
  return person;
};

const notesOf = (world: ScenarioWorld) => {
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

const folderOf = (world: ScenarioWorld, name: string): StoredFolder => {
  const folder = notesOf(world).folders?.[name];
  if (folder === undefined) {
    throw new Error(`The note folder ${name} was not set up in this scenario.`);
  }
  return folder;
};

const signUpPerson = async (world: ScenarioWorld, name: string) => {
  world.people ??= {};
  const person = await signedInPerson(world.api, name);
  world.people[name] = person;
  if (name === ANNA) {
    world.people.anna = person;
  }
  return person;
};

const storeNote = (
  world: ScenarioWorld,
  title: string,
  id: string,
  ownerName: string,
  familyId: string | null,
) => {
  notesOf(world).notes[title] = { id, title, ownerName, familyId };
};

const scenariosWithFamily = new WeakSet<ScenarioWorld>();

const ensureAnnaHasFamily = async (world: ScenarioWorld) => {
  if (scenariosWithFamily.has(world)) {
    return;
  }
  await createFamilyOfOwn(world, ANNA);
  scenariosWithFamily.add(world);
};

const openPage = async (
  page: Page,
  world: ScenarioWorld,
  viewport: typeof DESKTOP_VIEWPORT,
  path: string,
) => {
  if (!signedInPages.has(page)) {
    await ensureAnnaHasFamily(world);
    const anna = personOf(world, ANNA);
    await signInThroughUi(page, { email: anna.email, password: anna.password, displayName: ANNA });
    signedInPages.add(page);
  }
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${path}`);
};

const notePathOf = (world: ScenarioWorld, title: string): string => {
  const note = noteOf(world, title);
  if (note.ownerName === BEN) {
    return `/notes/${SHARED_OWNER}/${personOf(world, BEN).userId}/${note.id}`;
  }
  return `/notes/${note.familyId ?? PERSONAL}/${ALL_VIEW}/${note.id}`;
};

const openEditor = async (page: Page, world: ScenarioWorld, title: string) => {
  await openPage(page, world, DESKTOP_VIEWPORT, notePathOf(world, title));
  await expect(page.getByTestId("note-editor-pane")).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
  await expect(
    page
      .getByTestId("note-title-input")
      .or(page.getByTestId("note-title"))
      .or(page.getByTestId("note-editor-error")),
  ).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
};

const toastWith = (page: Page, text: string): Locator =>
  page.getByTestId("toast").filter({ hasText: text });

const expectToast = async (page: Page, text: string) => {
  await expect(toastWith(page, text).first()).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
};

const editorHeaderOf = (page: Page): Locator => page.getByTestId("editor-header");

const chooseInEditorMenu = async (page: Page, action: string) => {
  await editorHeaderOf(page).getByTestId("note-editor-actions-trigger").click();
  await editorHeaderOf(page).getByTestId(`note-action-${action}`).click();
};

const cardItemOf = (page: Page, title: string): Locator =>
  page.locator("li").filter({
    has: page.getByTestId("note-card").filter({ hasText: title }),
  });

const chooseOnCard = async (page: Page, title: string, action: string) => {
  await cardItemOf(page, title).getByTestId("note-card-actions-trigger").click();
  await page.getByTestId(`note-action-${action}`).click();
};

const moveDialogOf = (page: Page): Locator => page.getByTestId("note-move-dialog");

const submitMove = async (page: Page, folderName: string) => {
  await moveDialogOf(page).getByRole("treeitem").filter({ hasText: folderName }).first().click();
  await moveDialogOf(page).getByTestId("note-move-submit").click();
  await expect(moveDialogOf(page)).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
};

const openSheetFor = async (page: Page, world: ScenarioWorld, title: string) => {
  const note = noteOf(world, title);
  await page.getByTestId(`note-item-actions-${note.id}`).first().click();
  await expect(page.getByTestId("note-actions-sheet")).toBeVisible();
};

const chooseInSheet = async (page: Page, action: string) => {
  await page.getByTestId(`note-sheet-${action}`).click();
};

const confirmTrashNote = async (page: Page) => {
  await page.getByTestId("delete-note-confirm").click();
  await expect(page.getByTestId("delete-note-dialog")).toHaveCount(0, {
    timeout: EXPECT_TIMEOUT_MS,
  });
};

const trashRowOf = (page: Page, title: string): Locator =>
  page.getByTestId("trash-note-row").filter({ hasText: title });

const askPurgeNote = async (page: Page, title: string) => {
  await trashRowOf(page, title).getByTestId("trash-note-purge").click();
  await expect(page.getByTestId("purge-note-dialog")).toBeVisible();
};

const confirmPurgeNote = async (page: Page) => {
  await page.getByTestId("purge-note-confirm").click();
  await expect(page.getByTestId("purge-note-dialog")).toHaveCount(0, {
    timeout: EXPECT_TIMEOUT_MS,
  });
};

const folderActionsOf = (page: Page, folder: StoredFolder): Locator =>
  page.getByTestId(`folder-actions-${folder.id}`);

const folderActionsMenuOf = (page: Page, folder: StoredFolder): Locator =>
  page.getByTestId(`folder-actions-menu-${folder.id}`);

const chooseFolderAction = async (page: Page, folder: StoredFolder, action: string) => {
  await folderActionsOf(page, folder).click();
  await folderActionsMenuOf(page, folder).getByTestId(`folder-action-${action}`).click();
};

const fillFolderName = async (page: Page, dialogTestId: string, prefix: string, name: string) => {
  const dialog = page.getByTestId(dialogTestId);
  await dialog.getByRole("textbox").fill(name);
  await dialog.getByTestId(`${prefix}-submit`).click();
};

const confirmTrashFolder = async (page: Page) => {
  await page.getByTestId("trash-folder-confirm").click();
  await expect(page.getByTestId("trash-folder-dialog")).toHaveCount(0, {
    timeout: EXPECT_TIMEOUT_MS,
  });
};

const railFolderItem = (page: Page, folder: StoredFolder): Locator =>
  page.getByTestId(`rail-folder-${folder.id}`);

const folderRowOf = (page: Page, folder: StoredFolder): Locator =>
  page.getByTestId(`folder-row-${folder.id}`);

const readNoteAsOwner = async (world: ScenarioWorld, title: string) => {
  const note = noteOf(world, title);
  const owner = personOf(world, note.ownerName);
  return getNoteAs(world.api, owner.session, note.id, note.familyId);
};

const personalTitlesOf = async (world: ScenarioWorld): Promise<string[]> =>
  (await listNotesAs(world.api, personOf(world, ANNA).session, { scope: PERSONAL })).map(
    (entry) => entry.title,
  );

const trashTitlesOf = async (world: ScenarioWorld): Promise<string[]> =>
  (await listNoteTrashAs(world.api, personOf(world, ANNA).session, null)).map(
    (entry) => entry.title,
  );

const pinnedTitleOf = async (world: ScenarioWorld, title: string): Promise<boolean> => {
  const response = await readNoteAsOwner(world, title);
  return (response.body as { pinned: boolean }).pinned;
};

const todoOf = async (world: ScenarioWorld, title: string): Promise<boolean> => {
  const response = await readNoteAsOwner(world, title);
  return (response.body as { todo: boolean }).todo;
};

Given("Anna is signed in on a phone", async ({ world }) => {
  await signUpPerson(world, ANNA);
});

Given(
  /^Ben has shared the note "([^"]*)" with Anna as read only$/,
  async ({ world }, title: string) => {
    const ben = await signUpPerson(world, BEN);
    const anna = personOf(world, ANNA);
    const created = await createNoteAs(world.api, ben.session, {
      scope: PERSONAL,
      title,
      content: "Soup of the week",
      folderId: null,
    });
    expect(created.status, `Ben could not create ${title}`).toBe(201);
    const id = (created.body as { id: string }).id;
    storeNote(world, title, id, BEN, null);
    await expect
      .poll(
        async () =>
          (
            await shareNoteAs(
              world.api,
              ben.session,
              id,
              { sharedWithUserId: anna.userId, accessType: "view" },
              null,
            )
          ).status,
        { message: `Ben could not share ${title}`, timeout: EXPECT_TIMEOUT_MS },
      )
      .toBeLessThan(300);
  },
);

Given(/^the pin request for the note "([^"]*)" fails$/, async ({ page, world }, title: string) => {
  const id = noteOf(world, title).id;
  await page.route(new RegExp(`/api/notes/${id}/pin$`), async (route) => {
    if (route.request().method() !== "PUT") {
      await route.continue();
      return;
    }
    await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
});

When(/^Anna opens the note "([^"]*)" on the desktop$/, async ({ page, world }, title: string) => {
  await openEditor(page, world, title);
});

When("Anna opens the notes list on the desktop", async ({ page, world }) => {
  await openPage(page, world, DESKTOP_VIEWPORT, `/notes/${PERSONAL}/${ALL_VIEW}`);
  await expect(page.getByTestId("notes-list-pane")).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
});

When("Anna opens the archived notes on the desktop", async ({ page, world }) => {
  await openPage(page, world, DESKTOP_VIEWPORT, `/notes/${PERSONAL}/${ARCHIVED_VIEW}`);
  await expect(page.getByTestId("notes-list-pane")).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
});

When("Anna opens the note trash on the desktop", async ({ page, world }) => {
  await openPage(page, world, DESKTOP_VIEWPORT, `/notes/${PERSONAL}/${TRASH_VIEW}`);
  await expect(page.getByTestId("notes-trash-list")).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
});

When("Anna pins the note from the editor menu", async ({ page }) => {
  await chooseInEditorMenu(page, "pin");
  await expectToast(page, "Note pinned");
});

When("Anna tries to pin the note from the editor menu", async ({ page }) => {
  await chooseInEditorMenu(page, "pin");
});

When(/^Anna unpins the note "([^"]*)" from its card menu$/, async ({ page }, title: string) => {
  await chooseOnCard(page, title, "unpin");
  await expectToast(page, "Note unpinned");
});

When("Anna archives the note from the editor menu", async ({ page }) => {
  await chooseInEditorMenu(page, "archive");
  await expectToast(page, "Note archived");
});

When(/^Anna unarchives the note "([^"]*)" from its card menu$/, async ({ page }, title: string) => {
  await chooseOnCard(page, title, "unarchive");
  await expectToast(page, "Note unarchived");
});

When(
  /^Anna moves the note "([^"]*)" to the folder "([^"]*)"$/,
  async ({ page, world }, title: string, folderName: string) => {
    await openEditor(page, world, title);
    await chooseInEditorMenu(page, "move");
    await submitMove(page, folderName);
    await expectToast(page, "Note moved");
  },
);

When("Anna marks the note as a to-do from the editor menu", async ({ page }) => {
  await chooseInEditorMenu(page, "todo");
  await page.getByTestId("todo-due-confirm").click();
  await expect(page.getByTestId("todo-due-dialog")).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
});

When(
  /^Anna asks to move the note "([^"]*)" to the trash$/,
  async ({ page, world }, title: string) => {
    await openEditor(page, world, title);
    await chooseInEditorMenu(page, "trash");
  },
);

When(
  /^Anna moves the note "([^"]*)" to the trash from its card menu$/,
  async ({ page }, title: string) => {
    await chooseOnCard(page, title, "trash");
    await confirmTrashNote(page);
    await expectToast(page, "Note moved to the trash");
  },
);

When(/^Anna restores the note "([^"]*)" from the trash view$/, async ({ page }, title: string) => {
  await trashRowOf(page, title).getByTestId("trash-note-restore").click();
  await expectToast(page, "Note restored");
});

When(/^Anna asks to delete the note "([^"]*)" for good$/, async ({ page }, title: string) => {
  await askPurgeNote(page, title);
});

When(
  /^Anna confirms deleting the note "([^"]*)" for good in the dialog$/,
  async ({ page }, title: string) => {
    await confirmPurgeNote(page);
    await expectToast(page, "Note deleted for good");
    await expect(trashRowOf(page, title)).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
  },
);

When(/^Anna selects the personal folder "([^"]*)"$/, async ({ page, world }, name: string) => {
  await openPage(page, world, DESKTOP_VIEWPORT, `/notes/${PERSONAL}/${ALL_VIEW}`);
  await railFolderItem(page, folderOf(world, name)).click();
});

const storeCreatedSubfolder = async (
  world: ScenarioWorld,
  name: string,
  parentName: string,
): Promise<void> => {
  const parent = folderOf(world, parentName);
  const folders = await listNoteFoldersAs(world.api, personOf(world, ANNA).session);
  const created = folders.find((folder) => folder.name === name && folder.parentId === parent.id);
  if (created === undefined) {
    throw new Error(`Anna's folder ${name} inside ${parentName} was not created.`);
  }
  notesOf(world).folders = {
    ...notesOf(world).folders,
    [`${parentName}/${name}`]: { id: created.id, ownerName: ANNA, familyId: null },
  };
};

const renameStoredFolder = (world: ScenarioWorld, from: string, to: string): void => {
  const folders = { ...notesOf(world).folders };
  const folder = folders[from];
  if (folder === undefined) {
    throw new Error(`The note folder ${from} was not set up in this scenario.`);
  }
  delete folders[from];
  notesOf(world).folders = { ...folders, [to]: folder };
};

const submitFolderRename = async (
  page: Page,
  world: ScenarioWorld,
  from: string,
  to: string,
): Promise<void> => {
  await openPage(page, world, DESKTOP_VIEWPORT, `/notes/${PERSONAL}/${ALL_VIEW}`);
  await chooseFolderAction(page, folderOf(world, from), "rename");
  await fillFolderName(page, "rename-folder-dialog", "rename-entry", to);
};

When(
  /^Anna creates the folder "([^"]*)" inside "([^"]*)" from the rail$/,
  async ({ page, world }, name: string, parentName: string) => {
    await page.getByTestId("rail-new-folder").click();
    await fillFolderName(page, "notes-new-folder-dialog", "new-folder", name);
    await expectToast(page, "Folder created");
    await storeCreatedSubfolder(world, name, parentName);
  },
);

When(
  /^Anna renames the note folder "([^"]*)" to "([^"]*)"$/,
  async ({ page, world }, from: string, to: string) => {
    await submitFolderRename(page, world, from, to);
    await expectToast(page, "Folder renamed");
    renameStoredFolder(world, from, to);
  },
);

When(
  /^Anna tries to rename the note folder "([^"]*)" to "([^"]*)"$/,
  async ({ page, world }, from: string, to: string) => {
    await submitFolderRename(page, world, from, to);
  },
);

When(
  /^Anna moves the note folder "([^"]*)" to the trash$/,
  async ({ page, world }, name: string) => {
    await openPage(page, world, DESKTOP_VIEWPORT, `/notes/${PERSONAL}/${ALL_VIEW}`);
    await chooseFolderAction(page, folderOf(world, name), "trash");
  },
);

When("Anna confirms moving the note folder to the trash", async ({ page }) => {
  await confirmTrashFolder(page);
  await expectToast(page, "Folder moved to the trash");
});

When("Anna confirms moving the note to the trash", async ({ page }) => {
  await confirmTrashNote(page);
  await expectToast(page, "Note moved to the trash");
});

Then(/^Anna is asked to confirm moving the note to the trash$/, async ({ page }) => {
  await expect(page.getByTestId("delete-note-dialog")).toBeVisible();
});

Then(/^Anna sees no change to the note "([^"]*)" yet$/, async ({ world }, title: string) => {
  const response = await readNoteAsOwner(world, title);
  expect(response.status).toBe(200);
});

Then(
  /^Anna sees the note "([^"]*)" with the actions "([^"]*)" and "([^"]*)"$/,
  async ({ page }, title: string, restore: string, purge: string) => {
    const row = trashRowOf(page, title);
    await expect(row.getByTestId("trash-note-restore")).toHaveText(restore);
    await expect(row.getByTestId("trash-note-purge")).toHaveAccessibleName(purge);
  },
);

Then("Anna is told this cannot be undone", async ({ page }) => {
  await expect(page.getByTestId("purge-note-dialog")).toContainText(CANNOT_BE_UNDONE_TEXT);
});

Then(/^Anna sees the note folder "([^"]*)" in her rail$/, async ({ page }, name: string) => {
  await expect(page.getByTestId("collections-rail").getByText(name, { exact: true })).toBeVisible({
    timeout: EXPECT_TIMEOUT_MS,
  });
});

Then(/^Anna sees no note folder "([^"]*)" in her rail$/, async ({ page }, name: string) => {
  await expect(page.getByTestId("collections-rail").getByText(name, { exact: true })).toHaveCount(
    0,
    {
      timeout: EXPECT_TIMEOUT_MS,
    },
  );
});

Then("Anna is told the folder name is already used here", async ({ page }) => {
  await expect(page.getByTestId("rename-folder-dialog").getByRole("alert")).toContainText(
    DUPLICATE_FOLDER_TEXT,
  );
});

Then("Anna is asked to confirm moving the note folder to the trash", async ({ page }) => {
  await expect(page.getByTestId("trash-folder-dialog")).toBeVisible();
});

Then("Anna is told the action failed", async ({ page }) => {
  await expect(toastWith(page, FAILED_ACTION_TEXT).first()).toBeVisible({
    timeout: EXPECT_TIMEOUT_MS,
  });
});

Then(/^the note "([^"]*)" is not pinned$/, async ({ world }, title: string) => {
  expect(await pinnedTitleOf(world, title)).toBe(false);
});

Then(
  /^Anna sees the note "([^"]*)" first in her personal notes$/,
  async ({ page, world }, title: string) => {
    await openPage(page, world, DESKTOP_VIEWPORT, `/notes/${PERSONAL}/${ALL_VIEW}`);
    await expect(page.getByTestId("note-card-title").first()).toHaveText(title, {
      timeout: EXPECT_TIMEOUT_MS,
    });
  },
);

Then(
  /^Anna sees the note "([^"]*)" in her archived notes$/,
  async ({ page, world }, title: string) => {
    await openPage(page, world, DESKTOP_VIEWPORT, `/notes/${PERSONAL}/${ARCHIVED_VIEW}`);
    await expect(cardItemOf(page, title)).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
  },
);

Then(/^the note "([^"]*)" is marked as a to-do$/, async ({ world }, title: string) => {
  await expect.poll(() => todoOf(world, title), { timeout: TODO_STATE_TIMEOUT_MS }).toBe(true);
});

Then(
  /^Anna sees the note "([^"]*)" in the family "([^"]*)"$/,
  async ({ world }, title: string, family: string) => {
    const familyId = familyIdNamed(world, family);
    const entries = await listNotesAs(
      world.api,
      personOf(world, ANNA).session,
      { scope: "family" },
      familyId,
    );
    expect(entries.map((entry) => entry.title)).toContain(title);
  },
);

Then(/^Anna sees the note "([^"]*)" in no list$/, async ({ world }, title: string) => {
  expect(await personalTitlesOf(world)).not.toContain(title);
  expect(await trashTitlesOf(world)).not.toContain(title);
});

Then("Anna sees no note actions menu", async ({ page }) => {
  await expect(page.getByTestId("note-title").or(page.getByTestId("note-title-input"))).toBeVisible(
    {
      timeout: EXPECT_TIMEOUT_MS,
    },
  );
  await expect(page.getByTestId("note-editor-actions-trigger")).toHaveCount(0);
});

When("Anna opens the personal folder list on the phone", async ({ page, world }) => {
  await openPage(page, world, PHONE_VIEWPORT, `/notes/${PERSONAL}/${ALL_VIEW}`);
  await expect(page.getByTestId("mobile-folder-list")).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
});

When(
  /^Anna opens the actions sheet for the note "([^"]*)"$/,
  async ({ page, world }, title: string) => {
    await openSheetFor(page, world, title);
  },
);

When("Anna pins the note from the actions sheet", async ({ page }) => {
  await chooseInSheet(page, "pin");
  await expectToast(page, "Note pinned");
});

When("Anna archives the note from the actions sheet", async ({ page }) => {
  await chooseInSheet(page, "archive");
  await expectToast(page, "Note archived");
});

When(
  /^Anna moves the note "([^"]*)" to the folder "([^"]*)" from the actions sheet$/,
  async ({ page }, _title: string, folderName: string) => {
    await chooseInSheet(page, "move");
    await submitMove(page, folderName);
    await expectToast(page, "Note moved");
  },
);

When("Anna marks the note as a to-do from the actions sheet", async ({ page }) => {
  await chooseInSheet(page, "todo");
  await page.getByTestId("todo-due-confirm").click();
  await expect(page.getByTestId("todo-due-dialog")).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
});

When("Anna moves the note to the trash from the actions sheet", async ({ page }) => {
  await chooseInSheet(page, "trash");
});

When("Anna opens the trash screen on the phone", async ({ page, world }) => {
  await openPage(page, world, PHONE_VIEWPORT, `/notes/${PERSONAL}/${TRASH_VIEW}`);
  await expect(page.getByTestId("notes-trash-screen")).toBeVisible({
    timeout: EXPECT_TIMEOUT_MS,
  });
});

When(
  /^Anna restores the note "([^"]*)" from the trash screen$/,
  async ({ page }, title: string) => {
    await trashRowOf(page, title).getByTestId("trash-note-restore").click();
    await expectToast(page, "Note restored");
  },
);

Then(
  /^Anna sees the note "([^"]*)" in the trash list on the desktop$/,
  async ({ page }, title: string) => {
    await expect(trashRowOf(page, title)).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
  },
);

Then(/^Anna sees no note "([^"]*)" on the trash screen$/, async ({ page }, title: string) => {
  await page.reload();
  await expect(trashRowOf(page, title)).toHaveCount(0, { timeout: EXPECT_TIMEOUT_MS });
});

When("Anna opens the Folders screen on the phone", async ({ page, world }) => {
  await openPage(page, world, PHONE_VIEWPORT, FOLDERS_SCREEN_PATH);
  await expect(page.getByTestId("notes-folders-page")).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
});

When(
  /^Anna renames the note folder "([^"]*)" to "([^"]*)" from its actions sheet$/,
  async ({ page, world }, from: string, to: string) => {
    await chooseFolderAction(page, folderOf(world, from), "rename");
    await fillFolderName(page, "rename-folder-dialog", "rename-entry", to);
    await expectToast(page, "Folder renamed");
    renameStoredFolder(world, from, to);
  },
);

Then(
  /^Anna sees the note folder "([^"]*)" on the Folders screen$/,
  async ({ page, world }, name: string) => {
    await page.reload();
    await expect(folderRowOf(page, folderOf(world, name))).toContainText(name, {
      timeout: EXPECT_TIMEOUT_MS,
    });
  },
);

When(
  /^Anna moves the note folder "([^"]*)" to the trash from its actions sheet$/,
  async ({ page, world }, name: string) => {
    await chooseFolderAction(page, folderOf(world, name), "trash");
    await confirmTrashFolder(page);
  },
);

Then(
  /^Anna sees no note folder "([^"]*)" on the Folders screen$/,
  async ({ page, world }, name: string) => {
    await page.reload();
    await expect(folderRowOf(page, folderOf(world, name))).toHaveCount(0, {
      timeout: EXPECT_TIMEOUT_MS,
    });
  },
);

const SHEET_TITLE_TEXT = "Note actions";
const TRANSPARENT_BACKGROUND = "rgba(0, 0, 0, 0)";

const actionsSheetOf = (page: Page): Locator => page.getByTestId("note-actions-sheet");

const actionRowLabelled = (page: Page, label: string): Locator =>
  actionsSheetOf(page).getByRole("button").filter({ hasText: label });

const dangerColourOf = (row: Locator): Promise<string> =>
  row.evaluate((element) => {
    const probe = document.createElement("span");
    probe.style.color = "var(--og-color-danger)";
    element.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  });

Then("Anna sees the actions sheet title as a heading", async ({ page }) => {
  await expect(actionsSheetOf(page).locator("h2")).toHaveText(SHEET_TITLE_TEXT, {
    timeout: EXPECT_TIMEOUT_MS,
  });
});

Then("Anna sees the actions as menu rows without a filled background", async ({ page }) => {
  const rows = actionsSheetOf(page).getByRole("button");
  await expect(rows.first()).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
  for (const row of await rows.all()) {
    await expect(row).toHaveCSS("background-color", TRANSPARENT_BACKGROUND);
  }
});

Then(/^Anna sees "([^"]*)" marked as destructive$/, async ({ page }, label: string) => {
  const row = actionRowLabelled(page, label);
  await expect(row).toBeVisible({ timeout: EXPECT_TIMEOUT_MS });
  await expect(row).toHaveCSS("color", await dangerColourOf(row));
});

Then("the note actions sheet has no accessibility problems in light mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});

Then("the note actions sheet has no accessibility problems in dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await blockingViolationDescriptions(page)).toEqual([]);
});
