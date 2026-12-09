// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import { createFamilyAs } from "../support/factories/files.js";
import { createNoteAs, getNoteAs, patchNoteAs } from "../support/factories/notes.js";
import { createNoteFolderAs } from "../support/factories/note-folders.js";
import { sessionOf } from "../support/factories/calendar-events.js";
import { shareNoteAs } from "../support/factories/note-shares.js";
import type { NotesWorld, StoredNote } from "../support/factories/types.js";
import { holdResponseUntilReleased } from "../support/hold-response-until-released.js";
import { releaseHeld } from "../support/release-held-get.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "The desktop notes list pane with cards, filter, sort and states";
const SCREEN_TAG = "@screen:";
const NOTES_LIST_KEY = "notes-list";
const NOTES_LIST_ROUTE = /\/api\/notes\?.*\bsort=/;
const ANNA = "Anna";
const SMART_VIEW_ALL = "all";
const MAX_KEYBOARD_STEPS = 60;
const SHARE_VIEW_LEVEL = "view";
const CHECKED_ITEM = "- [x]";
const OPEN_ITEM = "- [ ]";
const SMART_VIEW_TEST_IDS: Record<string, string> = {
  Trash: "rail-trash",
};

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

const storeNote = (
  world: ScenarioWorld,
  title: string,
  note: Pick<StoredNote, "id" | "familyId"> & Partial<Pick<StoredNote, "ownerName">>,
): void => {
  notesOf(world).notes[title] = { ...note, title, ownerName: note.ownerName ?? ANNA };
};

const createPersonalNote = async (
  world: ScenarioWorld,
  title: string,
  content: string,
): Promise<string> => {
  const response = await createNoteAs(world.api, await ownSessionOf(world), {
    scope: "personal",
    title,
    content,
    folderId: null,
  });
  expect(response.status, `Anna could not create the note ${title}`).toBe(201);
  const id = (response.body as { id: string }).id;
  storeNote(world, title, { id, familyId: null });
  return id;
};

const checklistOf = (done: number, total: number): string =>
  Array.from({ length: total }, (_, index) => {
    const marker = index < done ? CHECKED_ITEM : OPEN_ITEM;
    return `${marker} item ${index + 1}`;
  }).join("\n");

const cardTitled = (page: Page, title: string): Locator =>
  page.getByTestId("note-card").filter({
    has: page.getByTestId("note-card-title").filter({ hasText: new RegExp(`^${title}$`) }),
  });

const railOf = (page: Page): Locator => page.getByTestId("collections-rail");

const paneOf = (page: Page): Locator => page.getByTestId("notes-list-pane");

const isFocusedOn = (locator: Locator): Promise<boolean> =>
  locator.evaluate((element) => element === document.activeElement);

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

Given(
  /^Anna has a personal note "([^"]*)" with the excerpt "([^"]*)" tagged "([^"]*)"$/,
  async ({ world }, title: string, excerpt: string, tag: string) => {
    await createPersonalNote(world, title, `${excerpt} ${tag}`);
  },
);

Given(
  /^Anna has a personal note "([^"]*)" with the excerpt "([^"]*)"$/,
  async ({ world }, title: string, excerpt: string) => {
    await createPersonalNote(world, title, excerpt);
  },
);

Given(
  /^Anna has a personal note "([^"]*)" and a personal note "([^"]*)"$/,
  async ({ world }, first: string, second: string) => {
    await createPersonalNote(world, first, "");
    await createPersonalNote(world, second, "");
  },
);

Given(
  /^Anna has a personal note "([^"]*)" outside any folder$/,
  async ({ world }, title: string) => {
    await createPersonalNote(world, title, "");
  },
);

Given(
  /^Anna has a personal note "([^"]*)" shared with "([^"]*)"$/,
  async ({ world }, title: string, sharee: string) => {
    const id = await createPersonalNote(world, title, "");
    const recipient = await sessionOf(world, sharee);
    const response = await shareNoteAs(world.api, await ownSessionOf(world), id, {
      sharedWithUserId: recipient.userId,
      accessType: SHARE_VIEW_LEVEL,
    });
    expect(response.status, `Anna could not share ${title} with ${sharee}`).toBeLessThan(300);
  },
);

Given(
  /^Anna has a personal note "([^"]*)" that is not shared$/,
  async ({ world }, title: string) => {
    await createPersonalNote(world, title, "");
  },
);

Given(
  /^Anna has a personal note "([^"]*)" with (\d+) of (\d+) to-dos done$/,
  async ({ world }, title: string, done: string, total: string) => {
    await createPersonalNote(world, title, checklistOf(Number(done), Number(total)));
  },
);

Given(
  /^Anna has a personal note "([^"]*)" without a checklist$/,
  async ({ world }, title: string) => {
    await createPersonalNote(world, title, "Layer the sauce and the pasta");
  },
);

Given(
  /^Anna has a personal note "([^"]*)" with a table and an image$/,
  async ({ world }, title: string) => {
    await createPersonalNote(
      world,
      title,
      "| Ingredient | Amount |\n| --- | --- |\n| Pasta | 500 g |\n\n![photo](photo.png)",
    );
  },
);

Given(
  /^Anna has a personal note "([^"]*)" created first and a personal note "([^"]*)" created second$/,
  async ({ world }, first: string, second: string) => {
    await createPersonalNote(world, first, "");
    await createPersonalNote(world, second, "");
  },
);

Given(
  /^Anna has a personal folder "([^"]*)" with (\d+) notes$/,
  async ({ world }, name: string, count: string) => {
    const session = await ownSessionOf(world);
    const response = await createNoteFolderAs(world.api, session, {
      scope: "personal",
      parentId: null,
      name,
    });
    expect(response.status, `Anna could not create the folder ${name}`).toBe(201);
    const folderId = (response.body as { id: string }).id;
    for (let index = 1; index <= Number(count); index += 1) {
      const noteResponse = await createNoteAs(world.api, session, {
        scope: "personal",
        title: `Note ${index}`,
        content: "",
        folderId,
      });
      expect(noteResponse.status, `Anna could not create note ${index}`).toBe(201);
    }
  },
);

Given(/^Anna has (\d+) personal notes$/, async ({ world }, count: string) => {
  const session = await ownSessionOf(world);
  for (let index = 1; index <= Number(count); index += 1) {
    const response = await createNoteAs(world.api, session, {
      scope: "personal",
      title: `Note ${index}`,
      content: "",
      folderId: null,
    });
    expect(response.status, `Anna could not create note ${index}`).toBe(201);
  }
});

Given(
  /^Anna belongs to the family "([^"]*)" with a note "([^"]*)" outside any folder$/,
  async ({ world }, family: string, title: string) => {
    const session = await ownSessionOf(world);
    const created = await createFamilyAs(world.api, session, family);
    world.families.push(created);
    const response = await createNoteAs(
      world.api,
      session,
      { scope: "family", title, content: "", folderId: null },
      created.id,
    );
    expect(response.status, `Anna could not create ${title} in ${family}`).toBe(201);
    storeNote(world, title, { id: (response.body as { id: string }).id, familyId: created.id });
  },
);

Given("the notes service is slow", async ({ page }) => {
  await holdResponseUntilReleased(page, { key: NOTES_LIST_KEY, pattern: NOTES_LIST_ROUTE });
});

Given("the notes service is unavailable", async ({ page }) => {
  let failed = false;
  await page.route(NOTES_LIST_ROUTE, async (route) => {
    if (route.request().method() !== "GET" || failed) {
      await route.continue();
      return;
    }
    failed = true;
    await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
});

When(/^Anna opens the family "([^"]*)" notes list$/, async ({ page, world }, family: string) => {
  const familyId = world.families.find((created) => created.name === family)?.id;
  expect(familyId, `The family ${family} was not set up in this scenario.`).toBeDefined();
  await page.goto(`${webBaseUrl()}/notes/${familyId}/${SMART_VIEW_ALL}`);
});

When(/^Anna opens the "([^"]*)" view in the collections rail$/, async ({ page }, view: string) => {
  const testId = SMART_VIEW_TEST_IDS[view];
  expect(testId, `The smart view ${view} is not known to the notes list tests.`).toBeDefined();
  await railOf(page)
    .getByTestId(testId ?? "")
    .click();
});

When(/^Anna clicks the card "([^"]*)" in the notes list$/, async ({ page }, title: string) => {
  await cardTitled(page, title).click();
});

When(/^Anna filters the notes list with "([^"]*)"$/, async ({ page }, text: string) => {
  await page.getByTestId("notes-list-filter").fill(text);
});

When(/^Anna clicks "([^"]*)" in the notes list$/, async ({ page }, label: string) => {
  await paneOf(page).getByRole("button", { name: label }).click();
});

When(/^Anna sorts the notes list by "([^"]*)"$/, async ({ page }, option: string) => {
  await page.getByTestId("notes-list-sort").selectOption({ label: option });
});

When("Anna scrolls the notes list to its end", async ({ page }) => {
  await page.getByTestId("notes-list-end").scrollIntoViewIfNeeded();
});

When(
  /^the note "([^"]*)" is renamed to "([^"]*)" in another session$/,
  async ({ world }, title: string, renamed: string) => {
    const note = noteOf(world, title);
    const session = await ownSessionOf(world);
    const current = await getNoteAs(world.api, session, note.id);
    expect(current.status).toBe(200);
    const version = (current.body as { version: number }).version;
    const response = await patchNoteAs(world.api, session, note.id, {
      expectedVersion: version,
      title: renamed,
    });
    expect(response.status, `The note ${title} could not be renamed`).toBe(200);
    delete notesOf(world).notes[title];
    storeNote(world, renamed, note);
  },
);

When("Anna's note is renamed elsewhere", async ({ page }) => {
  await railOf(page).getByTestId("rail-new-folder").click();
  const dialog = page.getByTestId("notes-new-folder-dialog");
  await dialog.getByTestId("new-folder-name").fill("Changes");
  await dialog.getByTestId("new-folder-submit").click();
});

Then(
  /^the notes list shows a card for "([^"]*)" with the excerpt "([^"]*)" and the tag "([^"]*)"$/,
  async ({ page, $tags }, title: string, excerpt: string, tag: string) => {
    const card = cardTitled(page, title);
    await expect(card.getByTestId("note-card-excerpt")).toHaveText(excerpt);
    await expect(card.getByTestId("note-card-tags")).toContainText(tag);
    await captureTaggedScreen(page, $tags);
  },
);

Then("the card shows the time it was last updated", async ({ page }) => {
  await expect(page.getByTestId("note-card").first().getByTestId("note-card-time")).toHaveText(
    /\S/,
  );
});

Then(
  /^the card for "([^"]*)" shows the folder label "([^"]*)"$/,
  async ({ page }, title: string, label: string) => {
    await expect(cardTitled(page, title).getByTestId("note-card-label")).toHaveText(label);
  },
);

Then(
  /^the card for "([^"]*)" shows the sharing indicator "([^"]*)"$/,
  async ({ page }, title: string, indicator: string) => {
    await expect(cardTitled(page, title).getByTestId("note-card-shared")).toHaveText(indicator);
  },
);

Then(
  /^the card for "([^"]*)" does not show a sharing indicator$/,
  async ({ page }, title: string) => {
    await expect(cardTitled(page, title).getByTestId("note-card-shared")).toHaveCount(0);
  },
);

Then(
  /^the card for "([^"]*)" shows the progress "([^"]*)"$/,
  async ({ page }, title: string, progress: string) => {
    await expect(cardTitled(page, title).getByTestId("note-card-progress")).toContainText(progress);
  },
);

Then(/^the card for "([^"]*)" shows no progress$/, async ({ page }, title: string) => {
  await expect(cardTitled(page, title).getByTestId("note-card-progress")).toHaveCount(0);
});

Then(
  /^the card for "([^"]*)" shows no reading time, thumbnail or table count$/,
  async ({ page }, title: string) => {
    const card = cardTitled(page, title);
    await expect(card).not.toContainText(/min read/i);
    await expect(card).not.toContainText(/\d+ tables?/i);
    await expect(card.locator("img")).toHaveCount(0);
  },
);

Then(/^the notes list shows only the card "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(page.getByTestId("note-card-title")).toHaveText([title]);
});

Then(/^the notes list count reads "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(page.getByTestId("notes-list-count")).toHaveText(text);
});

Then(
  /^the card "([^"]*)" is marked as the current note$/,
  async ({ page, $tags }, title: string) => {
    await expect(cardTitled(page, title)).toHaveAttribute("aria-current", "true");
    await captureTaggedScreen(page, $tags);
  },
);

Then(/^the note "([^"]*)" is open$/, async ({ page, world }, title: string) => {
  await expect(page).toHaveURL(new RegExp(noteOf(world, title).id));
});

Then(/^the notes list shows the message "([^"]*)"$/, async ({ page }, message: string) => {
  await expect(paneOf(page).getByText(message, { exact: true })).toBeVisible();
});

Then("the notes list sort control is disabled", async ({ page }) => {
  await expect(page.getByTestId("notes-list-sort")).toBeDisabled();
});

Then(
  /^the list shows the new title "([^"]*)"$/,
  async ({ page }, title: string) => {
    await expect(cardTitled(page, title)).toBeVisible();
  },
);

Then(
  /^the notes list shows the cards in the order "([^"]*)", "([^"]*)"$/,
  async ({ page }, first: string, second: string) => {
    await expect(page.getByTestId("note-card-title")).toHaveText([first, second]);
  },
);

Then(/^the notes list shows (\d+) cards$/, async ({ page }, count: string) => {
  await expect(page.getByTestId("note-card")).toHaveCount(Number(count));
});

Then(/^the notes list shows the hint "([^"]*)"$/, async ({ page }, hint: string) => {
  await expect(paneOf(page).getByText(hint, { exact: true })).toBeVisible();
});

Then("the notes list shows a loading skeleton", async ({ page, $tags }) => {
  const skeleton = page.getByTestId("notes-list-skeleton");
  await expect(skeleton).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then(/^the notes list shows the card "([^"]*)" once loaded$/, async ({ page }, title: string) => {
  releaseHeld(page, NOTES_LIST_KEY);
  await expect(cardTitled(page, title)).toBeVisible();
});

Then(/^the notes list shows the error "([^"]*)"$/, async ({ page }, message: string) => {
  await expect(page.getByTestId("notes-list-error")).toContainText(message);
});

Then(
  /^Anna can open the card "([^"]*)" with the keyboard$/,
  async ({ page, world }, title: string) => {
    const card = cardTitled(page, title);
    await page.getByTestId("notes-list-filter").focus();
    for (let step = 0; step < MAX_KEYBOARD_STEPS; step += 1) {
      if (await isFocusedOn(card)) {
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(new RegExp(noteOf(world, title).id));
        return;
      }
      await page.keyboard.press("Tab");
    }
    throw new Error(`The keyboard could not reach the card ${title} in the notes list.`);
  },
);

Then(
  "the notes page has no accessibility violations in light and dark themes",
  async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      expect(await blockingViolationDescriptions(page), `${colorScheme} theme`).toEqual([]);
    }
  },
);
