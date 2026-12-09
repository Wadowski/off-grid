// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { createNoteAs, getNoteAs, patchNoteAs } from "../support/factories/notes.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import type { NotesWorld, StoredNote } from "../support/factories/types.js";
import { ownSessionOf } from "../support/own-session.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi, type WebAccount } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PERSONAL_FOLDER = "all";
const PERSONAL_OWNER = "personal";
const SAVE_TIMEOUT_MS = 15_000;
const CONFLICT_NOTICE = "note-conflict-notice";
const RAW_EDITOR = "note-raw-editor";
const PREVIEW = "markdown-preview";
const TITLE_INPUT = "note-title-input";
const SAVE_INDICATOR = "note-save-indicator";
const TOOLBAR_BOLD = "toolbar-bold";
const TOOLBAR_TASK_LIST = "toolbar-task-list";
const NOTE_ERROR = "note-editor-error";
const NOTE_RETRY = "note-editor-retry";
const ANNA = "Anna";
const ANNA_DISPLAY_NAME = "Anna Kowalska";

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  return world.notes;
};

const storedNoteOf = (world: ScenarioWorld, title: string): StoredNote => {
  const note = notesOf(world).notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const annaSessionOf = async (world: ScenarioWorld) => {
  if (world.ownAccount !== undefined) {
    return ownSessionOf(world);
  }
  const session = world.people?.anna?.session;
  if (session === undefined) {
    throw new Error("Anna is not signed in for this scenario.");
  }
  return session;
};

const ensureBrowserSignedIn = async (page: Page, world: ScenarioWorld): Promise<void> => {
  if (world.ownAccount !== undefined) {
    return;
  }
  const anna = world.people?.anna;
  if (anna === undefined) {
    throw new Error("Anna is not signed in for this scenario.");
  }
  const account: WebAccount = {
    email: anna.email,
    password: anna.password,
    displayName: ANNA_DISPLAY_NAME,
  };
  world.ownAccount = account;
  await signInThroughUi(page, account);
};

const createAnnaNote = async (
  world: ScenarioWorld,
  title: string,
  content: string,
): Promise<void> => {
  const response: JsonResponse = await createNoteAs(
    world.api,
    await annaSessionOf(world),
    { scope: "personal", title, content },
    null,
  );
  expect(response.status, `Anna could not create ${title}`).toBe(201);
  notesOf(world).notes[title] = {
    id: (response.body as { id: string }).id,
    title,
    ownerName: ANNA,
    familyId: null,
  };
};

const readStoredNote = async (world: ScenarioWorld, title: string) => {
  const note = storedNoteOf(world, title);
  const response = await getNoteAs(world.api, await annaSessionOf(world), note.id, null);
  expect(response.status, `Anna cannot read ${title}`).toBe(200);
  return response.body as { title: string; content: string; version: number };
};

const openInEditor = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  await ensureBrowserSignedIn(page, world);
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await page.goto(
    `${webBaseUrl()}/notes/${PERSONAL_OWNER}/${PERSONAL_FOLDER}/${storedNoteOf(world, title).id}`,
  );
  await expect(page.getByTestId("note-editor-pane")).toBeVisible();
  await expect(page.getByTestId(TITLE_INPUT).or(page.getByTestId(NOTE_ERROR))).toBeVisible({
    timeout: SAVE_TIMEOUT_MS,
  });
};

const switchMode = async (page: Page, mode: "raw" | "preview"): Promise<void> => {
  await page.getByTestId(`segmented-option-${mode}`).click();
};

const ensureRawMode = async (page: Page): Promise<Locator> => {
  const raw = page.getByTestId(RAW_EDITOR);
  if (!(await raw.isVisible())) {
    await switchMode(page, "raw");
  }
  await expect(raw).toBeVisible();
  return raw;
};

const typeAtEnd = async (page: Page, text: string): Promise<void> => {
  const raw = await ensureRawMode(page);
  await raw.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.type(text);
};

const visibleNoteText = async (page: Page): Promise<string> => {
  const raw = page.getByTestId(RAW_EDITOR);
  if (await raw.isVisible()) {
    return raw.inputValue();
  }
  return (await page.getByTestId(PREVIEW).textContent()) ?? "";
};

const previewOf = (page: Page): Locator => page.getByTestId(PREVIEW);

Given(
  /^Anna writes a personal note "([^"]*)" with this markdown:$/,
  async ({ world }, title: string, docString: string) => {
    await createAnnaNote(world, title, docString);
  },
);

Given(
  /^Anna writes a personal note "([^"]*)" with the text "([^"]*)"$/,
  async ({ world }, title: string, text: string) => {
    await createAnnaNote(world, title, text);
  },
);

Given(/^loading the note "([^"]*)" fails once$/, async ({ page, world }, title: string) => {
  const id = storedNoteOf(world, title).id;
  let failed = false;
  await page.route(new RegExp(`/api/notes/${id}(\\?.*)?$`), async (route) => {
    if (!failed && route.request().method() === "GET") {
      failed = true;
      await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
      return;
    }
    await route.continue();
  });
});

Given(
  /^Anna has changed the note "([^"]*)" on another device to the text "([^"]*)"$/,
  async ({ world }, title: string, text: string) => {
    const note = storedNoteOf(world, title);
    const current = await readStoredNote(world, title);
    const response = await patchNoteAs(
      world.api,
      await annaSessionOf(world),
      note.id,
      { expectedVersion: current.version, content: text },
      null,
    );
    expect(response.status, `Anna could not change ${title} on another device`).toBe(200);
  },
);

When(/^Anna opens the note "([^"]*)" in the editor$/, async ({ page, world }, title: string) => {
  await openInEditor(page, world, title);
});

When(/^Anna opens the note "([^"]*)" in Raw$/, async ({ page, world }, title: string) => {
  await openInEditor(page, world, title);
  await switchMode(page, "raw");
  await expect(page.getByTestId(RAW_EDITOR)).toBeVisible();
});

When(/^Anna switches the note to (Raw|Preview)$/, async ({ page }, mode: string) => {
  await switchMode(page, mode.toLowerCase() === "raw" ? "raw" : "preview");
});

When(/^Anna types "([^"]*)" at the end of the note$/, async ({ page }, text: string) => {
  await typeAtEnd(page, text);
});

When(
  /^Anna types more text into the note "([^"]*)" and pauses$/,
  async ({ page, world }, title: string) => {
    await openInEditor(page, world, title);
    await typeAtEnd(page, " and a scarf");
  },
);

When(/^Anna renames the note to "([^"]*)" and pauses$/, async ({ page }, title: string) => {
  await page.getByTestId(TITLE_INPUT).fill(title);
});

When(/^Anna selects "([^"]*)" and presses the bold button$/, async ({ page }, text: string) => {
  const raw = await ensureRawMode(page);
  const value = await raw.inputValue();
  const start = value.indexOf(text);
  expect(start, `${text} is not in the note`).toBeGreaterThanOrEqual(0);
  await raw.evaluate(
    (element: HTMLTextAreaElement, range: number[]) => {
      element.focus();
      element.setSelectionRange(range[0] ?? 0, range[1] ?? 0);
    },
    [start, start + text.length],
  );
  await page.getByTestId(TOOLBAR_BOLD).click();
});

When("Anna presses the task list button in the toolbar", async ({ page }) => {
  await page.getByTestId(TOOLBAR_TASK_LIST).click();
});

When(/^Anna presses Control plus K in the note$/, async ({ page }) => {
  const raw = await ensureRawMode(page);
  await raw.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Control+k");
});

When(/^Anna chooses Reload in the conflict notice$/, async ({ page }) => {
  await page.getByTestId("conflict-reload").click();
});

When(/^Anna chooses Keep mine as a copy in the conflict notice$/, async ({ page }) => {
  await page.getByTestId("conflict-keep-copy").click();
});

When(/^Anna chooses Try again for the note$/, async ({ page }) => {
  await page.getByTestId(NOTE_RETRY).click();
});

Then(/^Anna sees the title "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(page.getByTestId(TITLE_INPUT)).toHaveValue(title);
});

Then(/^Anna sees the heading "([^"]*)"$/, async ({ page }, heading: string) => {
  await expect(previewOf(page).getByRole("heading", { name: heading })).toBeVisible();
});

Then(/^Anna sees the list item "([^"]*)"$/, async ({ page }, item: string) => {
  await expect(previewOf(page).getByRole("listitem").filter({ hasText: item })).toBeVisible();
});

Then("Anna sees the creation date of the note in the footer", async ({ page }) => {
  await expect(page.getByTestId("editor-footer")).toContainText("Created");
});

Then(/^Anna sees the markdown source "([^"]*)"$/, async ({ page }, text: string) => {
  await expect
    .poll(async () => (await page.getByTestId(RAW_EDITOR).inputValue()).includes(text), {
      timeout: SAVE_TIMEOUT_MS,
    })
    .toBe(true);
});

Then(/^Anna sees a quote "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(previewOf(page).locator("blockquote")).toContainText(text);
});

Then(/^Anna sees the checked item "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(previewOf(page).getByRole("checkbox", { name: text })).toBeChecked();
});

Then(/^Anna sees the unchecked item "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(previewOf(page).getByRole("checkbox", { name: text })).not.toBeChecked();
});

Then(/^Anna sees the code "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(previewOf(page).locator("code").filter({ hasText: text })).toBeVisible();
});

Then(/^Anna sees the link "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(previewOf(page).getByRole("link", { name: text })).toBeVisible();
});

Then(/^Anna sees "([^"]*)" as plain text without a link$/, async ({ page }, text: string) => {
  await expect(previewOf(page).getByRole("link", { name: text })).toHaveCount(0);
  await expect(previewOf(page)).toContainText(text);
});

Then("Anna sees no image in the note", async ({ page }) => {
  await expect(previewOf(page).locator("img")).toHaveCount(0);
});

Then("no script runs in the editor", async ({ page }) => {
  const ran = await page.evaluate(
    () => (window as unknown as { hacked?: boolean }).hacked === true,
  );
  expect(ran).toBe(false);
});

Then("Anna sees that the note is saved", async ({ page }) => {
  await expect(page.getByTestId(SAVE_INDICATOR)).toHaveAttribute("data-status", "saved", {
    timeout: SAVE_TIMEOUT_MS,
  });
});

Then(/^Anna sees the conflict notice$/, async ({ page }) => {
  await expect(page.getByTestId(CONFLICT_NOTICE)).toBeVisible({ timeout: SAVE_TIMEOUT_MS });
});

Then(
  /^Anna sees that the conflict notice has no title and no text of the note$/,
  async ({ page }) => {
    const notice = page.getByTestId(CONFLICT_NOTICE);
    await expect(notice).not.toContainText("Gift ideas");
    await expect(notice).not.toContainText("Wooden spoon");
  },
);

Then(/^Anna sees the text "([^"]*)" in the note$/, async ({ page }, text: string) => {
  await expect
    .poll(async () => (await visibleNoteText(page)).includes(text), {
      timeout: SAVE_TIMEOUT_MS,
    })
    .toBe(true);
});

Then("Anna sees that the note could not be loaded", async ({ page }) => {
  await expect(page.getByTestId(NOTE_ERROR)).toBeVisible();
});

Then(
  /^the saved note "([^"]*)" has the text "([^"]*)"$/,
  async ({ world }, title: string, text: string) => {
    await expect
      .poll(async () => (await readStoredNote(world, title)).content, {
        timeout: SAVE_TIMEOUT_MS,
      })
      .toBe(text);
  },
);

Then(
  /^the saved note "([^"]*)" has the title "([^"]*)"$/,
  async ({ world }, title: string, expected: string) => {
    await expect
      .poll(async () => (await readStoredNote(world, title)).title, {
        timeout: SAVE_TIMEOUT_MS,
      })
      .toBe(expected);
  },
);

Then(/^the note "([^"]*)" is saved with the new text$/, async ({ world }, title: string) => {
  await expect
    .poll(async () => (await readStoredNote(world, title)).content, {
      timeout: SAVE_TIMEOUT_MS,
    })
    .toContain(" and a scarf");
});
