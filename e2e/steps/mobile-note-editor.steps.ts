// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import type { NotesWorld, StoredNote } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi, type WebAccount } from "../support/web-session.js";
import { personPage } from "./desktop-note-editor.steps.js";

const { When, Then } = createBdd(test);

const PHONE_VIEWPORT = { width: 375, height: 812 };
const PERSONAL_OWNER = "personal";
const PERSONAL_FOLDER = "all";
const BACK_LABEL_PREFIX = "Back to ";
const ANNA_DISPLAY_NAME = "Anna Kowalska";
const EDITOR_TIMEOUT_MS = 15_000;
const KEYBOARD_HEIGHT_PX = 300;
const MIN_TOUCH_TARGET_PX = 44;
const ROW_ALIGNMENT_TOLERANCE_PX = 0.5;
const NOTE_ROW_SELECTOR = '[data-testid^="note-row-"]';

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

const ensureAnnaSignedIn = async (page: Page, world: ScenarioWorld): Promise<void> => {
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

const openEditorOnPhone = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
): Promise<void> => {
  const note = storedNoteOf(world, title);
  const owner = note.familyId ?? PERSONAL_OWNER;
  await page.setViewportSize(PHONE_VIEWPORT);
  await page.goto(`${webBaseUrl()}/notes/${owner}/${PERSONAL_FOLDER}/${note.id}`);
  await expectEditorLoaded(page);
};

const expectEditorLoaded = async (page: Page): Promise<void> => {
  await expect(page.getByTestId("mobile-editor-header")).toBeVisible();
  await expect(
    page
      .getByTestId("note-title-input")
      .or(page.getByTestId("note-title"))
      .or(page.getByTestId("note-editor-error")),
  ).toBeVisible({ timeout: EDITOR_TIMEOUT_MS });
};

const backLinkOf = (page: Page): Locator => page.getByTestId("mobile-editor-back");

const toolbarOf = (page: Page): Locator => page.getByTestId("formatting-toolbar");

const requireBox = async (locator: Locator, name: string) => {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error(`${name} is not rendered`);
  }
  return box;
};

const KEYBOARD_EMULATION = (): void => {
  const fakeViewport = Object.assign(new EventTarget(), {
    height: window.innerHeight,
    offsetTop: 0,
    width: window.innerWidth,
    scale: 1,
  });
  Object.defineProperty(window, "visualViewport", { value: fakeViewport, configurable: true });
  Object.defineProperty(window, "__setKeyboardCovered", {
    value: (coveredPx: number) => {
      fakeViewport.height = window.innerHeight - coveredPx;
      fakeViewport.dispatchEvent(new Event("resize"));
    },
    configurable: true,
  });
};

When(
  /^Anna opens the note "([^"]*)" in the editor on a phone$/,
  async ({ page, world }, title: string) => {
    await ensureAnnaSignedIn(page, world);
    await openEditorOnPhone(page, world, title);
  },
);

When(
  /^Anna opens the note "([^"]*)" from the folder list on a phone$/,
  async ({ page }, title: string) => {
    await page.locator(NOTE_ROW_SELECTOR).filter({ hasText: title }).first().click();
    await expectEditorLoaded(page);
  },
);

When("Anna goes back from the note to the folder list", async ({ page }) => {
  await backLinkOf(page).click();
});

When("the on-screen keyboard opens on a phone", async ({ page }) => {
  await page.addInitScript(KEYBOARD_EMULATION);
  await page.reload();
  await expectEditorLoaded(page);
  await page.evaluate((coveredPx: number) => {
    const hook = window as unknown as { __setKeyboardCovered: (px: number) => void };
    hook.__setKeyboardCovered(coveredPx);
  }, KEYBOARD_HEIGHT_PX);
});

When(
  /^Ben opens the note "([^"]*)" in the editor on a phone$/,
  async ({ page, world }, title: string) => {
    const benPage = await personPage(page, world, "Ben");
    await openEditorOnPhone(benPage, world, title);
  },
);

Then("Anna sees the note editor with the app header and the tab bar", async ({ page }) => {
  await expect(page.locator(".og-header")).toBeVisible();
  await expect(page.locator(".og-tab-bar")).toBeVisible();
});

Then("Anna sees the editor top bar below the app header", async ({ page }) => {
  const header = await requireBox(page.locator(".og-header"), "The app header");
  const topBar = await requireBox(page.getByTestId("mobile-editor-header"), "The editor top bar");
  expect(topBar.y).toBeGreaterThanOrEqual(header.y + header.height - 0.5);
});

Then("Anna does not see the tab bar while the keyboard is open", async ({ page }) => {
  await expect(page.locator(".og-tab-bar")).toBeHidden();
});

Then("Ben sees the tab bar on a phone", async ({ page, world }) => {
  await expect((await personPage(page, world, "Ben")).locator(".og-tab-bar")).toBeVisible();
});

Then(
  /^Anna sees the back control labelled with the folder "([^"]*)"$/,
  async ({ page }, folder: string) => {
    await expect(page.getByRole("link", { name: `${BACK_LABEL_PREFIX}${folder}` })).toBeVisible();
  },
);

Then("Anna sees the Preview and Raw toggle in the top bar", async ({ page }) => {
  const header = page.getByTestId("mobile-editor-header");
  await expect(header.getByTestId("segmented-option-preview")).toBeVisible();
  await expect(header.getByTestId("segmented-option-raw")).toBeVisible();
});

Then(
  "Anna sees the back control and the Preview and Raw toggle in the first row",
  async ({ page }) => {
    const back = await requireBox(backLinkOf(page), "The back control");
    const preview = await requireBox(
      page.getByTestId("mobile-editor-header").getByTestId("segmented-option-preview"),
      "The Preview toggle",
    );
    const raw = await requireBox(
      page.getByTestId("mobile-editor-header").getByTestId("segmented-option-raw"),
      "The Raw toggle",
    );
    expect(Math.abs(back.y - preview.y)).toBeLessThanOrEqual(ROW_ALIGNMENT_TOLERANCE_PX);
    expect(Math.abs(back.y - raw.y)).toBeLessThanOrEqual(ROW_ALIGNMENT_TOLERANCE_PX);
  },
);

Then("Anna sees the note actions in a second row below it", async ({ page }) => {
  const firstRow = await requireBox(backLinkOf(page), "The back control");
  const actionsRow = await requireBox(
    page.getByTestId("mobile-editor-actions-row"),
    "The second row of note actions",
  );
  const actions = await requireBox(
    page.getByTestId("mobile-editor-actions-row").getByTestId("note-editor-actions-trigger"),
    "The note actions menu",
  );
  expect(actionsRow.y).toBeGreaterThanOrEqual(
    firstRow.y + firstRow.height - ROW_ALIGNMENT_TOLERANCE_PX,
  );
  expect(actions.y).toBeGreaterThanOrEqual(
    firstRow.y + firstRow.height - ROW_ALIGNMENT_TOLERANCE_PX,
  );
});

Then("Anna sees the formatting toolbar directly above the tab bar", async ({ page }) => {
  const toolbar = await requireBox(toolbarOf(page), "The formatting toolbar");
  const tabBar = await requireBox(page.locator(".og-tab-bar"), "The tab bar");
  expect(toolbar.y + toolbar.height).toBeLessThanOrEqual(tabBar.y + 0.5);
});

Then("the formatting toolbar sits above the on-screen keyboard", async ({ page }) => {
  const box = await requireBox(toolbarOf(page), "The formatting toolbar");
  const visibleBottom = await page.evaluate(
    (coveredPx: number) => window.innerHeight - coveredPx,
    KEYBOARD_HEIGHT_PX,
  );
  expect(box.y + box.height).toBeLessThanOrEqual(visibleBottom + 0.5);
});

Then(
  "Anna sees the Reload and Keep mine as a copy choices in the conflict notice",
  async ({ page }) => {
    await expect(page.getByTestId("conflict-reload")).toBeVisible();
    await expect(page.getByTestId("conflict-keep-copy")).toBeVisible();
  },
);

Then("Ben sees no formatting toolbar on a phone", async ({ page, world }) => {
  await expect(toolbarOf(await personPage(page, world, "Ben"))).toHaveCount(0);
});

Then("Ben sees no save indicator on a phone", async ({ page, world }) => {
  await expect(
    (await personPage(page, world, "Ben")).getByTestId("note-save-indicator"),
  ).toHaveCount(0);
});

Then("the top bar controls are at least 44 pixels in size", async ({ page }) => {
  await expectEditorLoaded(page);
  const controls = [
    backLinkOf(page),
    page.getByTestId("segmented-option-preview"),
    page.getByTestId("segmented-option-raw"),
  ];
  for (const control of controls) {
    const box = await requireBox(control, "A top bar control");
    expect(box.width).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET_PX);
    expect(box.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET_PX);
  }
});
