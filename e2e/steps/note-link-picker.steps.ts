// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  accountOf,
  DESKTOP_VIEWPORT,
  LOAD_TIMEOUT_MS,
  openEditForm,
  PHONE_VIEWPORT,
} from "../support/event-links-ui.js";
import { openFileDetailsPage } from "../support/file-links-ui.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { StoredNote } from "../support/factories/types.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";

const { When, Then } = createBdd(test);

const PERSONAL_FOLDER = "all";
const PERSONAL_OWNER = "personal";

const storedNoteOf = (world: ScenarioWorld, title: string): StoredNote => {
  const note = world.notes?.notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const pickerOf = (page: Page) => page.getByTestId("link-picker");

const rowsOf = (page: Page) => pickerOf(page).getByTestId(/^link-picker-row-/);

const settlePicker = async (page: Page): Promise<void> => {
  await expect(pickerOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await expect(page.getByTestId("link-picker-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

const openNoteForLinks = async (
  page: Page,
  world: ScenarioWorld,
  who: string,
  title: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await signInThroughUi(page, accountOf(world, who));
  const note = storedNoteOf(world, title);
  await page.setViewportSize(viewport);
  await page.goto(
    `${webBaseUrl()}/notes/${note.familyId ?? PERSONAL_OWNER}/${PERSONAL_FOLDER}/${note.id}`,
  );
  await expect(page.getByTestId("note-editor-pane")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await expect(page.getByTestId("note-links-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

const chooseTargetOfNote = async (page: Page, target: "file" | "event"): Promise<void> => {
  await page.getByTestId("note-links-add").click();
  if (target === "file") {
    await pickerOf(page).getByTestId("segmented-option-file").click();
  }
  await settlePicker(page);
};

const searchPicker = async (page: Page, text: string): Promise<void> => {
  await pickerOf(page).getByTestId("link-picker-search").fill(text);
};

const chooseInPicker = async (page: Page, title: string): Promise<void> => {
  await searchPicker(page, title);
  await rowsOf(page).filter({ hasText: title }).first().click();
  await expect(pickerOf(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
};

When(
  /^Anna links the note "([^"]*)" to the (file|event) "([^"]*)"$/,
  async ({ page, world }, noteTitle: string, target: string, targetTitle: string) => {
    await openNoteForLinks(page, world, "Anna", noteTitle, DESKTOP_VIEWPORT);
    await chooseTargetOfNote(page, target as "file" | "event");
    await chooseInPicker(page, targetTitle);
  },
);

When(
  /^Anna opens the link picker of the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    await openNoteForLinks(page, world, "Anna", noteTitle, DESKTOP_VIEWPORT);
    await page.getByTestId("note-links-add").click();
    await settlePicker(page);
  },
);

When(
  /^Anna opens the link picker of the note "([^"]*)" for files$/,
  async ({ page, world }, noteTitle: string) => {
    await openNoteForLinks(page, world, "Anna", noteTitle, DESKTOP_VIEWPORT);
    await chooseTargetOfNote(page, "file");
  },
);

When(
  /^Anna opens the link picker of the note "([^"]*)" for files on her phone$/,
  async ({ page, world }, noteTitle: string) => {
    await openNoteForLinks(page, world, "Anna", noteTitle, PHONE_VIEWPORT);
    await chooseTargetOfNote(page, "file");
  },
);

When(
  /^Anna opens the link picker of the event "([^"]*)" for notes$/,
  async ({ page, world }, eventTitle: string) => {
    await openEditForm(page, world, "Anna", eventTitle, DESKTOP_VIEWPORT);
    await page.getByTestId("event-links-add").click();
    await pickerOf(page).getByTestId("segmented-option-note").click();
    await settlePicker(page);
  },
);

When(
  /^(Anna|Cara) opens the link picker of the file "([^"]*)" for notes$/,
  async ({ page, world }, who: string, fileName: string) => {
    await openFileDetailsPage(page, world, fileName, DESKTOP_VIEWPORT, who);
    await page.getByTestId("file-links-add").click();
    await pickerOf(page).getByTestId("segmented-option-note").click();
    await settlePicker(page);
  },
);

When(
  /^Cara links the shared note "([^"]*)" to the file "([^"]*)"$/,
  async ({ page }, noteTitle: string) => {
    await chooseInPicker(page, noteTitle);
  },
);

When(/^Anna opens the links of the file "([^"]*)"$/, async ({ page, world }, fileName: string) => {
  await openFileDetailsPage(page, world, fileName, DESKTOP_VIEWPORT);
});

Then(/^the link picker lists the note "([^"]*)"$/, async ({ page }, noteTitle: string) => {
  await expect(rowsOf(page).filter({ hasText: noteTitle })).toBeVisible({
    timeout: LOAD_TIMEOUT_MS,
  });
});

Then(
  /^the link picker lists the note "([^"]*)" under Shared with me$/,
  async ({ page }, noteTitle: string) => {
    await expect(pickerOf(page).getByText("Shared with me")).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
    await expect(rowsOf(page).filter({ hasText: noteTitle })).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

Then(/^the link picker does not list the note "([^"]*)"$/, async ({ page }, noteTitle: string) => {
  await searchPicker(page, noteTitle);
  await expect(pickerOf(page).getByTestId("link-picker-empty-search")).toBeVisible({
    timeout: LOAD_TIMEOUT_MS,
  });
  await expect(rowsOf(page)).toHaveCount(0);
});

Then(/^the link picker lists the file "([^"]*)"$/, async ({ page }, fileName: string) => {
  await searchPicker(page, fileName);
  await expect(rowsOf(page).filter({ hasText: fileName })).toBeVisible({
    timeout: LOAD_TIMEOUT_MS,
  });
});

Then(
  /^(?:Anna|Cara) sees the note "([^"]*)" in the links of the file "[^"]*"$/,
  async ({ page }, noteTitle: string) => {
    await expect(
      page
        .getByTestId("file-links")
        .getByTestId("entity-link-title")
        .filter({ hasText: noteTitle }),
    ).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  },
);
