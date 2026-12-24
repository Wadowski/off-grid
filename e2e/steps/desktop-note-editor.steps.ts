// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Browser, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { createNoteAs, getNoteAs, patchNoteAs } from "../support/factories/notes.js";
import { shareNoteAs } from "../support/factories/note-shares.js";
import { joinFamilyAs } from "../support/factories/files.js";
import { signInWith } from "../support/factories/instance-admin.js";
import type { JsonResponse } from "../support/factories/instance-admin.js";
import type { Session } from "../support/factories/instance-admin.js";
import type { NotesWorld, StoredNote } from "../support/factories/types.js";
import { ownSessionOf } from "../support/own-session.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { createWebAccount, signInThroughUi } from "../support/web-session.js";
import type { WebAccount } from "../support/web-session.js";
import type { EditorPersonRecord } from "../support/types.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PERSONAL_FOLDER = "all";
const PERSONAL_OWNER = "personal";
const SAVE_TIMEOUT_MS = 15_000;
const ANNA = "Anna";
const ANNA_DISPLAY_NAME = "Anna Kowalska";
const HOSTILE_MARKDOWN = [
  "<script>window.hacked = true</script>",
  "",
  '<img src=x onerror="window.hacked = true">',
  "",
  "[Click](javascript:window.hacked=true)",
  "",
  "![Holiday photo](https://example.test/a.png)",
].join("\n");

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

const otherPeople = new WeakMap<ScenarioWorld, Map<string, EditorPersonRecord>>();

const annaSessionOf = async (world: ScenarioWorld): Promise<Session> => {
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

const recordOf = (world: ScenarioWorld, firstName: string): EditorPersonRecord => {
  const records = otherPeople.get(world);
  const record = records?.get(firstName);
  if (record === undefined) {
    throw new Error(`${firstName} is not set up in this scenario.`);
  }
  return record;
};

const addPerson = async (
  world: ScenarioWorld,
  displayName: string,
): Promise<EditorPersonRecord> => {
  const firstName = displayName.split(" ")[0] ?? displayName;
  const existing = otherPeople.get(world)?.get(firstName);
  if (existing !== undefined) {
    return existing;
  }
  const account = await createWebAccount(world.api, displayName);
  const signedIn = await signInWith(world.api, account.email, account.password);
  if (signedIn.session === undefined) {
    throw new Error(`${displayName} cannot sign in`);
  }
  const record: EditorPersonRecord = { account, session: signedIn.session };
  const records = otherPeople.get(world) ?? new Map<string, EditorPersonRecord>();
  records.set(firstName, record);
  otherPeople.set(world, records);
  return record;
};

export const personPage = async (
  page: Page,
  world: ScenarioWorld,
  firstName: string,
): Promise<Page> => {
  const record = recordOf(world, firstName);
  if (record.page !== undefined) {
    return record.page;
  }
  const browser: Browser | null = page.context().browser();
  if (browser === null) {
    throw new Error("No browser is available for a second person.");
  }
  const context = await browser.newContext();
  const personal = await context.newPage();
  await personal.setViewportSize(DESKTOP_VIEWPORT);
  await signInThroughUi(personal, record.account);
  record.page = personal;
  return personal;
};

const familyIdNamedFor = async (
  world: ScenarioWorld,
  session: Session,
  name: string,
): Promise<string> => {
  const response = await world.api.get("/api/families", {
    headers: { authorization: `Bearer ${session.accessToken}` },
    failOnStatusCode: false,
  });
  const body = (await response.json()) as { families?: { id: string; name: string }[] };
  const family = (body.families ?? []).find((candidate) => candidate.name === name);
  if (family === undefined) {
    throw new Error(`Anna is not a member of the family ${name}.`);
  }
  return family.id;
};

const createAnnaNote = async (
  world: ScenarioWorld,
  title: string,
  content: string,
  familyId: string | null,
  familyName?: string,
): Promise<void> => {
  const session = await annaSessionOf(world);
  const resolvedFamilyId =
    familyName === undefined ? null : await familyIdNamedFor(world, session, familyName);
  const scope = resolvedFamilyId === null ? "personal" : "family";
  const response: JsonResponse = await createNoteAs(
    world.api,
    session,
    { scope, title, content },
    resolvedFamilyId ?? familyId,
  );
  expect(response.status, `Anna could not create ${title}`).toBe(201);
  notesOf(world).notes[title] = {
    id: (response.body as { id: string }).id,
    title,
    ownerName: ANNA,
    familyId: resolvedFamilyId,
  };
};

const readStoredNote = async (world: ScenarioWorld, title: string) => {
  const note = storedNoteOf(world, title);
  const response = await getNoteAs(world.api, await annaSessionOf(world), note.id, note.familyId);
  expect(response.status, `Anna cannot read ${title}`).toBe(200);
  return response.body as { title: string; content: string; version: number };
};

export const openIn = async (
  target: Page,
  world: ScenarioWorld,
  title: string,
  viewport: { width: number; height: number } = DESKTOP_VIEWPORT,
): Promise<void> => {
  const note = storedNoteOf(world, title);
  const owner = note.familyId ?? PERSONAL_OWNER;
  await target.setViewportSize(viewport);
  await target.goto(`${webBaseUrl()}/notes/${owner}/${PERSONAL_FOLDER}/${note.id}`);
  await expect(target.getByTestId("note-editor-pane")).toBeVisible();
  await expect(
    target
      .getByTestId("note-title-input")
      .or(target.getByTestId("note-title"))
      .or(target.getByTestId("note-editor-error")),
  ).toBeVisible({
    timeout: SAVE_TIMEOUT_MS,
  });
};

const openAsAnna = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  await ensureBrowserSignedIn(page, world);
  await openIn(page, world, title);
};

const switchMode = async (page: Page, mode: "raw" | "preview"): Promise<void> => {
  await page.getByTestId(`segmented-option-${mode}`).click();
};

const ensureRawMode = async (page: Page): Promise<Locator> => {
  const raw = page.getByTestId("note-raw-editor");
  if (!(await raw.isVisible())) {
    await switchMode(page, "raw");
  }
  await expect(raw).toBeVisible();
  return raw;
};

const focusRawEditorBecausePickerCanCoverIt = async (raw: Locator): Promise<void> => {
  await raw.focus();
};

const typeAtEnd = async (page: Page, text: string): Promise<void> => {
  const raw = await ensureRawMode(page);
  await focusRawEditorBecausePickerCanCoverIt(raw);
  await page.keyboard.press("Control+End");
  await page.keyboard.type(text);
};

const visibleNoteText = async (page: Page): Promise<string> => {
  const raw = page.getByTestId("note-raw-editor");
  if (await raw.isVisible()) {
    return raw.inputValue();
  }
  return (await page.getByTestId("markdown-preview").textContent()) ?? "";
};

const previewOf = (page: Page): Locator => page.getByTestId("markdown-preview");

const saveIndicatorOf = (page: Page): Locator => page.getByTestId("note-save-indicator");

Given(
  /^Anna writes a personal note "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, title: string, content: string) => {
    await createAnnaNote(world, title, content, null);
  },
);

Given(
  /^Anna writes a personal note "([^"]*)" with this markdown:$/,
  async ({ world }, title: string, markdown: string) => {
    await createAnnaNote(world, title, markdown, null);
  },
);

Given(
  /^Anna writes a personal note "([^"]*)" with hostile markdown$/,
  async ({ world }, title: string) => {
    await createAnnaNote(world, title, HOSTILE_MARKDOWN, null);
  },
);

Given(
  /^Anna writes a family note "([^"]*)" in the family "([^"]*)" with the content "([^"]*)"$/,
  async ({ world }, title: string, family: string, content: string) => {
    await createAnnaNote(world, title, content, null, family);
  },
);

Given(
  /^Anna invites ([A-Z][a-z]+ [A-Z][a-z]+) to the family "([^"]*)"$/,
  async ({ world }, displayName: string, family: string) => {
    const session = await annaSessionOf(world);
    const familyId = await familyIdNamedFor(world, session, family);
    const record = await addPerson(world, displayName.trim());
    await joinFamilyAs(world.api, session, familyId, record.session);
  },
);

Given(
  /^Anna shares the note "([^"]*)" with ([A-Z][a-z]+ [A-Z][a-z]+) for viewing$/,
  async ({ world }, title: string, displayName: string) => {
    const record = await addPerson(world, displayName.trim());
    const note = storedNoteOf(world, title);
    await expect
      .poll(
        async () =>
          (
            await shareNoteAs(
              world.api,
              await annaSessionOf(world),
              note.id,
              { sharedWithUserId: record.session.userId, accessType: "view" },
              note.familyId,
            )
          ).status,
        { timeout: SAVE_TIMEOUT_MS },
      )
      .toBeLessThan(300);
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
  /^Anna has changed the note "([^"]*)" on another device to the content "([^"]*)"$/,
  async ({ world }, title: string, content: string) => {
    const note = storedNoteOf(world, title);
    const current = await readStoredNote(world, title);
    const response = await patchNoteAs(
      world.api,
      await annaSessionOf(world),
      note.id,
      { expectedVersion: current.version, content },
      note.familyId,
    );
    expect(response.status, `Anna could not change ${title} on another device`).toBe(200);
  },
);

When(/^Anna opens the note "([^"]*)" in the editor$/, async ({ page, world }, title: string) => {
  await openAsAnna(page, world, title);
});

When(/^Anna opens the note "([^"]*)" in Raw$/, async ({ page, world }, title: string) => {
  await openAsAnna(page, world, title);
  await switchMode(page, "raw");
  await expect(page.getByTestId("note-raw-editor")).toBeVisible();
});

When(/^Ben opens the note "([^"]*)" in the editor$/, async ({ page, world }, title: string) => {
  const benPage = await personPage(page, world, "Ben");
  await openIn(benPage, world, title);
});

When(
  /^Ben opens the family note "([^"]*)" in the editor$/,
  async ({ page, world }, title: string) => {
    const benPage = await personPage(page, world, "Ben");
    await openIn(benPage, world, title);
  },
);

When(/^Anna switches the note to (Raw|Preview)$/, async ({ page }, mode: string) => {
  await switchMode(page, mode.toLowerCase() === "raw" ? "raw" : "preview");
});

Then("Anna sees the new note in Raw with an editable source", async ({ page }) => {
  await expect(page.getByTestId("note-raw-editor")).toBeEditable();
});

Then("Anna sees the note in Preview", async ({ page }) => {
  await expect(
    previewOf(page).or(page.getByText("Nothing here yet. Switch to Raw to write.")),
  ).toBeVisible();
  await expect(page.getByTestId("note-raw-editor")).toHaveCount(0);
});

Then("the note editor is not focused", async ({ page }) => {
  await expect(page.locator("textarea:focus")).toHaveCount(0);
});

Then("the raw editor of the note has an accessible name and is focused", async ({ page }) => {
  const raw = page.getByTestId("note-raw-editor");
  await expect(raw).toBeFocused();
  await expect(raw).toHaveAccessibleName(/\S/);
});

When("Anna presses Tab", async ({ page }) => {
  await page.keyboard.press("Tab");
});

Then("the raw editor of the note is no longer focused", async ({ page }) => {
  await expect(page.getByTestId("note-raw-editor")).not.toBeFocused();
});

When(/^Anna types "([^"]*)" at the end of the note$/, async ({ page }, text: string) => {
  await typeAtEnd(page, text);
});

When(/^Ben types "([^"]*)" at the end of the note$/, async ({ page, world }, text: string) => {
  await typeAtEnd(await personPage(page, world, "Ben"), text);
});

When(
  /^Anna types more text into the note "([^"]*)" and pauses$/,
  async ({ page, world }, title: string) => {
    await openAsAnna(page, world, title);
    await typeAtEnd(page, " and a scarf");
  },
);

When(/^Anna renames the note to "([^"]*)" and pauses$/, async ({ page }, title: string) => {
  await ensureRawMode(page);
  await page.getByTestId("note-title-input").fill(title);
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
  await page.getByTestId("toolbar-bold").click();
});

When("Anna presses the task list button in the toolbar", async ({ page }) => {
  await page.getByTestId("toolbar-task-list").click();
});

When(/^Anna presses Control plus K in the note$/, async ({ page }) => {
  const raw = await ensureRawMode(page);
  await raw.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Control+k");
});

When("Anna chooses Reload in the conflict notice", async ({ page }) => {
  await page.getByTestId("conflict-reload").click();
});

When("Anna chooses Keep mine as a copy in the conflict notice", async ({ page }) => {
  await page.getByTestId("conflict-keep-copy").click();
});

When("Anna chooses Try again for the note", async ({ page }) => {
  await page.getByTestId("note-editor-retry").click();
});

When("Anna selects Raw with the keyboard", async ({ page }) => {
  await page.getByTestId("segmented-option-raw").focus();
  await page.keyboard.press("Enter");
});

When("Anna selects the task list button with the keyboard", async ({ page }) => {
  await page.getByTestId("toolbar-task-list").focus();
  await page.keyboard.press("Enter");
});

When("Anna selects Reload in the conflict notice with the keyboard", async ({ page }) => {
  await page.getByTestId("conflict-reload").focus();
  await page.keyboard.press("Enter");
});

Then(/^Anna sees the title "([^"]*)"$/, async ({ page }, title: string) => {
  const titleElement = page.getByTestId("note-title-input").or(page.getByTestId("note-title"));
  await expect(titleElement).toBeVisible({ timeout: SAVE_TIMEOUT_MS });
  await expect
    .poll(
      () =>
        titleElement.evaluate((element) =>
          element instanceof HTMLInputElement ? element.value : (element.textContent ?? "").trim(),
        ),
      { timeout: SAVE_TIMEOUT_MS },
    )
    .toBe(title);
});

Then(/^Anna sees the owner line "([^"]*)"$/, async ({ page }, owner: string) => {
  await expect(page.getByTestId("note-meta-line")).toContainText(owner);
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
    .poll(async () => (await page.getByTestId("note-raw-editor").inputValue()).includes(text), {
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

Then("the note never runs its script", async ({ page }) => {
  const ran = await page.evaluate(
    () => (window as unknown as { hacked?: boolean }).hacked === true,
  );
  expect(ran).toBe(false);
});

Then("Anna sees that the note is saved", async ({ page }) => {
  await expect(saveIndicatorOf(page)).toHaveAttribute("data-status", "saved", {
    timeout: SAVE_TIMEOUT_MS,
  });
});

Then("Ben sees that the note is saved", async ({ page, world }) => {
  await expect(saveIndicatorOf(await personPage(page, world, "Ben"))).toHaveAttribute(
    "data-status",
    "saved",
    {
      timeout: SAVE_TIMEOUT_MS,
    },
  );
});

Then("Anna sees the conflict notice", async ({ page }) => {
  await expect(page.getByTestId("note-conflict-notice")).toBeVisible({ timeout: SAVE_TIMEOUT_MS });
});

Then("Anna sees that the conflict notice shows no note content", async ({ page }) => {
  const notice = page.getByTestId("note-conflict-notice");
  await expect(notice).not.toContainText("Gift ideas");
  await expect(notice).not.toContainText("Wooden spoon");
});

Then(/^Anna sees the content "([^"]*)" in the note$/, async ({ page }, text: string) => {
  await expect
    .poll(async () => (await visibleNoteText(page)).includes(text), { timeout: SAVE_TIMEOUT_MS })
    .toBe(true);
});

Then("Anna sees that the note could not be loaded", async ({ page }) => {
  await expect(page.getByTestId("note-editor-error")).toBeVisible();
});

Then(/^Ben sees the title "([^"]*)" as read-only text$/, async ({ page, world }, title: string) => {
  await expect((await personPage(page, world, "Ben")).getByTestId("note-title")).toHaveText(title);
});

Then("Anna sees no formatting toolbar", async ({ page }) => {
  await expect(page.getByTestId("note-raw-editor")).toHaveCount(0);
  await expect(page.getByTestId("formatting-toolbar")).toHaveCount(0);
});

Then("Anna sees the formatting toolbar", async ({ page }) => {
  await expect(page.getByTestId("formatting-toolbar")).toBeVisible();
});

When("Ben switches the note to Raw", async ({ page, world }) => {
  const ben = await personPage(page, world, "Ben");
  await switchMode(ben, "raw");
  await expect(ben.getByTestId("note-raw-editor")).toBeVisible();
});

Then("Ben sees no formatting toolbar", async ({ page, world }) => {
  await expect(
    (await personPage(page, world, "Ben")).getByTestId("formatting-toolbar"),
  ).toHaveCount(0);
});

Then(/^Ben sees the caption "([^"]*)"$/, async ({ page, world }, caption: string) => {
  await expect((await personPage(page, world, "Ben")).getByText(caption)).toBeVisible();
});

Then(
  /^the saved note "([^"]*)" has the content "([^"]*)"$/,
  async ({ world }, title: string, content: string) => {
    await expect
      .poll(async () => (await readStoredNote(world, title)).content, { timeout: SAVE_TIMEOUT_MS })
      .toBe(content);
  },
);

Then(
  /^the saved note "([^"]*)" has the title "([^"]*)"$/,
  async ({ world }, title: string, expected: string) => {
    await expect
      .poll(async () => (await readStoredNote(world, title)).title, { timeout: SAVE_TIMEOUT_MS })
      .toBe(expected);
  },
);

Then(
  /^the saved family note "([^"]*)" has the content "([^"]*)"$/,
  async ({ world }, title: string, content: string) => {
    await expect
      .poll(async () => (await readStoredNote(world, title)).content, { timeout: SAVE_TIMEOUT_MS })
      .toBe(content);
  },
);

Then(/^the note "([^"]*)" is saved with the new content$/, async ({ world }, title: string) => {
  await expect
    .poll(async () => (await readStoredNote(world, title)).content, { timeout: SAVE_TIMEOUT_MS })
    .toContain(" and a scarf");
});

When(/^Anna ticks the checkbox "([^"]*)" in Preview$/, async ({ page }, text: string) => {
  await previewOf(page).getByRole("checkbox", { name: text }).click();
});

When(/^Anna unticks the checkbox "([^"]*)" in Preview$/, async ({ page }, text: string) => {
  await previewOf(page).getByRole("checkbox", { name: text }).click();
});

Then(
  /^the saved note "([^"]*)" has this markdown:$/,
  async ({ world }, title: string, markdown: string) => {
    await expect
      .poll(async () => (await readStoredNote(world, title)).content, { timeout: SAVE_TIMEOUT_MS })
      .toBe(markdown);
  },
);

Then(/^Anna sees the checked item "([^"]*)" struck through$/, async ({ page }, text: string) => {
  await expect(previewOf(page).locator("span[style*='line-through']")).toContainText(text);
});

Then(
  /^Ben sees the checkbox "([^"]*)" disabled in Preview$/,
  async ({ page, world }, text: string) => {
    await expect(
      (await personPage(page, world, "Ben")).getByRole("checkbox", { name: text }),
    ).toBeDisabled();
  },
);
