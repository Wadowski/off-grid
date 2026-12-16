// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  accountOf,
  DESKTOP_VIEWPORT,
  LOAD_TIMEOUT_MS,
  PHONE_VIEWPORT,
} from "../support/event-links-ui.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { linkSettled } from "../support/link-scenario.js";
import type { StoredNote } from "../support/factories/types.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const PERSONAL_FOLDER = "all";
const PERSONAL_OWNER = "personal";

const storedNoteOf = (world: ScenarioWorld, title: string): StoredNote => {
  const note = world.notes?.notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const linksSectionOf = (page: Page) => page.getByTestId("note-links-section");

const settleLinks = async (page: Page): Promise<void> => {
  await expect(page.getByTestId("note-links-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

const openNoteEditor = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  const note = storedNoteOf(world, title);
  await page.goto(
    `${webBaseUrl()}/notes/${note.familyId ?? PERSONAL_OWNER}/${PERSONAL_FOLDER}/${note.id}`,
  );
  await expect(page.getByTestId("note-editor-pane")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await settleLinks(page);
};

const openSharedNote = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  await signInThroughUi(page, accountOf(world, "Cara"));
  await page.goto(`${webBaseUrl()}/notes`);
  await page.getByTestId("rail-shared-with-me").getByRole("link", { name: title }).click();
  await expect(linksSectionOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await settleLinks(page);
};

Given(
  /^(\w+) has linked the note "([^"]*)" to the (?:file|event) "([^"]*)"$/,
  async ({ world }, who: string, noteTitle: string, targetTitle: string) => {
    await linkSettled(world, who, noteTitle, targetTitle);
  },
);

When(/^Anna opens the note "([^"]*)"$/, async ({ page, world }, title: string) => {
  await signInThroughUi(page, accountOf(world, "Anna"));
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await openNoteEditor(page, world, title);
});

When(/^Anna opens the note "([^"]*)" on her phone$/, async ({ page, world }, title: string) => {
  await signInThroughUi(page, accountOf(world, "Anna"));
  await page.setViewportSize(PHONE_VIEWPORT);
  await openNoteEditor(page, world, title);
});

When(
  /^Anna chooses the backlinks chip of the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await page.getByTestId("backlinks-chip").click();
  },
);

When(
  /^Anna removes the link between the note "([^"]*)" and the (?:file|event) "([^"]*)"$/,
  async ({ page, world }, noteTitle: string, targetTitle: string) => {
    await signInThroughUi(page, accountOf(world, "Anna"));
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await openNoteEditor(page, world, noteTitle);
    await linksSectionOf(page)
      .getByTestId("entity-link-row")
      .filter({ hasText: targetTitle })
      .getByTestId("entity-link-menu-trigger")
      .click();
    await page.getByTestId("entity-link-remove-action").click();
    await page.getByTestId("remove-link-confirm").click();
  },
);

When(
  /^Cara opens the links of the shared note "([^"]*)"$/,
  async ({ page, world }, title: string) => {
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await openSharedNote(page, world, title);
  },
);

Then(
  /^the note "([^"]*)" shows (\d+) backlinks$/,
  async ({ page }, _title: string, count: string) => {
    await expect(page.getByTestId("backlinks-chip")).toContainText(`${count} backlinks`, {
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

const expectLeftEdgeAligned = (actualLeft: number, expectedLeft: number): void => {
  expect(Math.abs(actualLeft - expectedLeft)).toBeLessThanOrEqual(1);
};

const expectSpansWidthOf = (actualWidth: number, containerWidth: number): void => {
  expect(Math.abs(actualWidth - containerWidth)).toBeLessThanOrEqual(1);
};

const requiredBox = async (locator: Locator) => {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error("The element has no bounding box.");
  }
  return box;
};

Then(
  /^Anna sees the linked items of the note "([^"]*)" flat against the left edge$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    const section = linksSectionOf(page);
    await expect(section.getByTestId("entity-link-row").first()).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
    const sectionHeadingRowBox = await requiredBox(
      section.locator("#note-links-heading").locator("xpath=.."),
    );
    const list = section.getByRole("list").first();
    const listBox = await requiredBox(list);
    const labelId = await list.getAttribute("aria-labelledby");
    const groupHeadingRowBox = await requiredBox(
      page.locator(`[id="${labelId ?? ""}"]`).locator("xpath=.."),
    );
    expectLeftEdgeAligned(groupHeadingRowBox.x, sectionHeadingRowBox.x);
    expectLeftEdgeAligned(listBox.x, sectionHeadingRowBox.x);
    const rows = section.getByTestId("entity-link-row");
    const rowCount = await rows.count();
    for (let index = 0; index < rowCount; index += 1) {
      const rowBox = await requiredBox(rows.nth(index));
      expectLeftEdgeAligned(rowBox.x, listBox.x);
      expectSpansWidthOf(rowBox.width, listBox.width);
    }
  },
);

Then(
  /^Anna sees the linked items of the note "([^"]*)" with the heading focused$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(linksSectionOf(page)).toBeVisible();
    await expect(page.locator("#note-links-heading")).toBeFocused();
  },
);

Then(
  /^Cara sees no remove action on the links of the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(linksSectionOf(page).getByTestId("entity-link-title").first()).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
    await expect(linksSectionOf(page).getByTestId("entity-link-menu-trigger")).toHaveCount(0);
  },
);

Then(
  /^Cara sees no link control on the links of the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(linksSectionOf(page).getByTestId("entity-link-title").first()).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
    await expect(linksSectionOf(page).getByTestId("note-links-add")).toHaveCount(0);
  },
);

Then(
  /^Anna sees a link control on the links of the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(linksSectionOf(page).getByTestId("note-links-add")).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

Then(
  /^Anna sees a remove control on the links of the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(linksSectionOf(page).getByTestId("entity-link-menu-trigger").first()).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

Then(
  /^(?:Anna|Cara) sees the (?:file|event) "([^"]*)" in the links of the note "([^"]*)"(?: on her phone)?$/,
  async ({ page, world }, linkTitle: string, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(
      linksSectionOf(page).getByTestId("entity-link-title").filter({ hasText: linkTitle }),
    ).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

Then(
  /^Anna sees no links in the links of the note "([^"]*)"$/,
  async ({ page, world }, noteTitle: string) => {
    storedNoteOf(world, noteTitle);
    await expect(linksSectionOf(page).getByTestId("note-links-empty")).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);
