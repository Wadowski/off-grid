// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { blockingViolationDescriptions } from "../support/accessibility.js";
import {
  accountOf,
  DESKTOP_VIEWPORT,
  LOAD_TIMEOUT_MS,
  linksOf,
  openEditForm,
  PHONE_VIEWPORT,
} from "../support/event-links-ui.js";
import { sessionOf } from "../support/factories/calendar-events.js";
import { addListItemAs } from "../support/factories/lists.js";
import { openFileDetailsPage } from "../support/file-links-ui.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { storedListNamed } from "../support/stored-list-named.js";
import { MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const ALL_VIEW = "all";
const PERSONAL_OWNER = "personal";
const PICK_ATTEMPT_TIMEOUT_MS = 3_000;
const TARGET_TYPES: Readonly<Record<string, string>> = {
  Event: "calendar-event",
  Note: "note",
  File: "file",
};

const sectionOf = (page: Page): Locator => page.getByTestId("list-links-section");

const pickerOf = (page: Page): Locator => page.getByTestId("link-picker");

const rowNamed = (scope: Locator, title: string, type: string): Locator =>
  scope.getByRole("button", { name: `${title}, ${type}`, exact: true });

const pathOfList = (world: ScenarioWorld, title: string, view: string): string =>
  `/lists/${view}/${encodeURIComponent(storedListNamed(world, title).id)}`;

const openListAs = async (
  page: Page,
  world: ScenarioWorld,
  who: string,
  path: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await signInThroughUi(page, accountOf(world, who));
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${path}`);
};

const expectLinksSettled = async (page: Page): Promise<void> => {
  await expect(sectionOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await expect(page.getByTestId("entity-link-list-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

const openLinkedItems = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  await openListAs(page, world, "Anna", pathOfList(world, title, ALL_VIEW), DESKTOP_VIEWPORT);
  await expectLinksSettled(page);
};

const openPicker = async (page: Page): Promise<void> => {
  await page.getByTestId("list-links-add").click();
  await expect(pickerOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
};

const chooseInPicker = async (page: Page, type: string, title: string): Promise<void> => {
  await pickerOf(page).getByTestId(`segmented-option-${TARGET_TYPES[type]}`).click();
  await pickerOf(page).getByTestId("link-picker-search").fill(title);
  const row = pickerOf(page)
    .getByTestId(/^link-picker-row-/)
    .filter({ hasText: title })
    .first();
  await expect(async () => {
    if ((await pickerOf(page).count()) > 0) {
      await row.click({ timeout: PICK_ATTEMPT_TIMEOUT_MS });
    }
    await expect(pickerOf(page)).toHaveCount(0, { timeout: PICK_ATTEMPT_TIMEOUT_MS });
  }).toPass({ timeout: MEMBER_READY_TIMEOUT_MS });
};

const removeRow = async (page: Page, scope: Locator, title: string): Promise<void> => {
  const row = scope.getByTestId("entity-link-row").filter({ hasText: title });
  await row.getByTestId("entity-link-menu-trigger").click({ timeout: LOAD_TIMEOUT_MS });
  await page.getByTestId("entity-link-remove-action").click();
  await page.getByTestId("remove-link-confirm").click();
  await expect(page.getByTestId("remove-link-dialog")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
  await expect(row).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
};

const noteLinksOf = (page: Page): Locator => page.getByTestId("note-links-section");

const openNotePage = async (page: Page, world: ScenarioWorld, title: string): Promise<void> => {
  const note = world.notes?.notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await signInThroughUi(page, accountOf(world, "Anna"));
  await page.goto(
    `${webBaseUrl()}/notes/${note.familyId ?? PERSONAL_OWNER}/${ALL_VIEW}/${note.id}`,
  );
  await expect(noteLinksOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
};

Given(
  /^the list "([^"]*)" holds the items "([^"]*)" and "([^"]*)"$/,
  async ({ world }, title: string, first: string, second: string) => {
    const list = storedListNamed(world, title);
    const owner = await sessionOf(world, "Anna");
    for (const text of [first, second]) {
      await expect
        .poll(
          async () => (await addListItemAs(world.api, owner, list.id, text, list.familyId)).status,
          { timeout: MEMBER_READY_TIMEOUT_MS },
        )
        .toBe(201);
    }
  },
);

When(
  /^Anna opens the linked items of the list "([^"]*)" on a desktop$/,
  async ({ page, world }, title: string) => {
    await openLinkedItems(page, world, title);
  },
);

When(
  /^Ben opens the linked items of Anna's list "([^"]*)" on a desktop$/,
  async ({ page, world }, title: string) => {
    const owner = await sessionOf(world, "Anna");
    const path = pathOfList(world, title, `shared-${owner.userId}`);
    await openListAs(page, world, "Ben", path, DESKTOP_VIEWPORT);
    await expectLinksSettled(page);
  },
);

When(
  /^Anna opens the Links tab of the list "([^"]*)" on a phone$/,
  async ({ page, world }, title: string) => {
    await openListAs(page, world, "Anna", pathOfList(world, title, ALL_VIEW), PHONE_VIEWPORT);
    await page.getByTestId("segmented-option-links").click({ timeout: LOAD_TIMEOUT_MS });
    await expectLinksSettled(page);
  },
);

When("Anna opens the link picker of the list", async ({ page }) => {
  await openPicker(page);
});

When(
  /^Anna links the "(Event|Note|File)" "([^"]*)" in the link picker of the list$/,
  async ({ page }, type: string, title: string) => {
    await openPicker(page);
    await chooseInPicker(page, type, title);
  },
);

When(
  /^Anna removes "([^"]*)" from the linked items of the list$/,
  async ({ page }, title: string) => {
    await removeRow(page, sectionOf(page), title);
  },
);

When(
  /^Anna removes the list "([^"]*)" from the links of the note page "([^"]*)"$/,
  async ({ page, world }, listTitle: string, noteTitle: string) => {
    await openNotePage(page, world, noteTitle);
    await removeRow(page, noteLinksOf(page), listTitle);
  },
);

When(
  /^Anna removes the list "([^"]*)" from the links of the file page "([^"]*)"$/,
  async ({ page, world }, listTitle: string, fileName: string) => {
    await openFileDetailsPage(page, world, fileName, DESKTOP_VIEWPORT);
    await removeRow(page, page.getByTestId("file-links"), listTitle);
  },
);

When(
  /^Anna removes the list "([^"]*)" from the links of the event form "([^"]*)"$/,
  async ({ page, world }, listTitle: string, eventTitle: string) => {
    await openEditForm(page, world, "Anna", eventTitle, DESKTOP_VIEWPORT);
    await removeRow(page, linksOf(page), listTitle);
  },
);

When(
  /^Anna opens the list "([^"]*)" from the links of the note page "([^"]*)"$/,
  async ({ page, world }, listTitle: string, noteTitle: string) => {
    await openNotePage(page, world, noteTitle);
    await rowNamed(noteLinksOf(page), listTitle, "List").click({ timeout: LOAD_TIMEOUT_MS });
  },
);

When(
  /^Anna opens the list "([^"]*)" from the links of the file page "([^"]*)"$/,
  async ({ page, world }, listTitle: string, fileName: string) => {
    await openFileDetailsPage(page, world, fileName, DESKTOP_VIEWPORT);
    await rowNamed(page.getByTestId("file-links"), listTitle, "List").click({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

Then("the linked items of the list are empty", async ({ page }) => {
  await expect(page.getByTestId("list-links-empty")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then("the list offers to link an entity", async ({ page }) => {
  await expect(page.getByTestId("list-links-add")).toBeVisible();
});

Then("the link picker of the list offers events, notes and files", async ({ page }) => {
  for (const targetType of Object.values(TARGET_TYPES)) {
    await expect(pickerOf(page).getByTestId(`segmented-option-${targetType}`)).toBeVisible();
  }
});

Then(
  /^the linked items of the list show "([^"]*)" with the type "([^"]*)"$/,
  async ({ page }, title: string, type: string) => {
    await expect(rowNamed(sectionOf(page), title, type)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  },
);

Then("the linked items of the list offer no changes", async ({ page }) => {
  await expect(page.getByTestId("list-links-add")).toHaveCount(0);
  await expect(sectionOf(page).getByTestId("entity-link-menu-trigger")).toHaveCount(0);
});

Then(/^the event card of the list no longer shows "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(rowNamed(page.getByTestId("list-event-section"), title, "Event")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
});

Then("the linked items have no accessibility violations in light and dark", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    expect(await blockingViolationDescriptions(page)).toEqual([]);
  }
});
