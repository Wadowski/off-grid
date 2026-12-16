// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import {
  DESKTOP_VIEWPORT,
  LOAD_TIMEOUT_MS,
  PHONE_VIEWPORT,
  driveIdOf,
  linkItemControl,
  linkItemPicker,
  linkItemRowNamed,
  linkItemRowOfDrive,
  linksOf,
  openEditForm,
  settleLinks,
  settleMotion,
} from "../support/event-links-ui.js";
import { endpointNamed, linkScenario } from "../support/link-scenario.js";
import { captureScreen } from "../support/screenshots.js";

const { When, Then } = createBdd(test);

const FEATURE = "calendar-event-links-ui";
const FIXED_NOT_FOUND_TEXT = "That item can no longer be found.";
const LINKS_ROUTE = "**/api/links";

const openPicker = async (page: Page): Promise<void> => {
  await linkItemControl(page).click();
  await expect(linkItemPicker(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
};

const selectFileType = async (page: Page): Promise<void> => {
  await linkItemPicker(page).getByTestId("segmented-option-file").click();
};

const searchPicker = async (page: Page, text: string): Promise<void> => {
  await selectFileType(page);
  await page.getByTestId("link-picker-search").fill(text);
};

const chooseFile = async (page: Page, name: string): Promise<void> => {
  await linkItemRowNamed(page, name).click();
};

const linkFileToEvent = async (
  page: Page,
  world: ScenarioWorld,
  fileName: string,
  eventTitle: string,
): Promise<void> => {
  await openPicker(page);
  await searchPicker(page, fileName);
  await chooseFile(page, fileName);
  await expect(linkItemPicker(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
  await rememberFamilyOfLinkedFile(world, fileName, eventTitle);
};

const rememberFamilyOfLinkedFile = async (
  world: ScenarioWorld,
  fileName: string,
  eventTitle: string,
): Promise<void> => {
  const scenario = linkScenario(world);
  const file = await endpointNamed(world, fileName);
  const event = await endpointNamed(world, eventTitle);
  const eventFamily = scenario.familyOfEntity.get(event.entityId);
  if (eventFamily !== undefined) {
    scenario.familyOfEntity.set(file.entityId, eventFamily);
  }
};

When(
  /^Anna opens the link item picker from the event "([^"]*)" in the edit form on a desktop$/,
  async ({ page, world }, title: string) => {
    await openEditForm(page, world, "Anna", title, DESKTOP_VIEWPORT);
    await openPicker(page);
  },
);

When(
  /^Anna links the file "([^"]*)" to the event "([^"]*)" with the link item control$/,
  async ({ page, world }, fileName: string, title: string) => {
    await linkFileToEvent(page, world, fileName, title);
  },
);

When(
  /^Anna links the file "([^"]*)" to the event "([^"]*)" from the edit form of the event$/,
  async ({ page, world }, fileName: string, title: string) => {
    await openEditForm(page, world, "Anna", title, DESKTOP_VIEWPORT);
    await linkFileToEvent(page, world, fileName, title);
  },
);

When(
  /^Anna links the file "([^"]*)" in the new event modal$/,
  async ({ page }, fileName: string) => {
    await openPicker(page);
    await searchPicker(page, fileName);
    await chooseFile(page, fileName);
    await expect(linkItemPicker(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
  },
);

Then("Anna sees no link item control in the linked items section", async ({ page }) => {
  await settleLinks(page);
  await expect(linkItemControl(page)).toHaveCount(0);
});

Then("Anna sees no remove control in the linked items section", async ({ page }) => {
  await settleLinks(page);
  await expect(linksOf(page).getByTestId("entity-link-menu-trigger")).toHaveCount(0);
});

Then("Anna sees a link item control in the linked items section", async ({ page }) => {
  await settleLinks(page);
  await expect(linkItemControl(page)).toHaveCount(1);
});

Then("Anna sees a remove control in the linked items section", async ({ page }) => {
  await settleLinks(page);
  await expect(linksOf(page).getByTestId("entity-link-menu-trigger").first()).toBeVisible();
});

When(
  /^Anna opens the drive that holds "([^"]*)" in the link item picker$/,
  async ({ page, world }, name: string) => {
    const driveId = await driveIdOf(world, name);
    await selectFileType(page);
    await linkItemRowOfDrive(page, driveId).click();
  },
);

When(
  /^Anna opens the folder "([^"]*)" in the link item picker$/,
  async ({ page }, name: string) => {
    await linkItemRowNamed(page, name).click();
  },
);

When(
  /^Anna chooses the file "([^"]*)" in the link item picker$/,
  async ({ page }, name: string) => {
    await chooseFile(page, name);
  },
);

When(/^Anna searches the link item picker for "([^"]*)"$/, async ({ page }, text: string) => {
  await searchPicker(page, text);
});

When(
  /^the file "([^"]*)" can no longer be linked when Anna chooses it$/,
  async ({ page, world }, name: string) => {
    const { entityId } = await endpointNamed(world, name);
    await page.route(LINKS_ROUTE, (route) =>
      route.request().method() === "POST" && (route.request().postData() ?? "").includes(entityId)
        ? route.fulfill({
            status: 404,
            contentType: "application/json",
            body: JSON.stringify({ code: "NOT_FOUND", message: "Not found" }),
          })
        : route.continue(),
    );
  },
);

Then(
  /^Anna sees the file "([^"]*)" marked as linked in the picker$/,
  async ({ page }, name: string) => {
    await expect(linkItemRowNamed(page, name)).toHaveAttribute("data-linked", "true", {
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

Then(/^Anna cannot choose the file "([^"]*)" in the picker$/, async ({ page }, name: string) => {
  await expect(linkItemRowNamed(page, name)).toHaveAttribute("aria-disabled", "true");
});

Then(/^Anna sees the file "([^"]*)" in the link item picker$/, async ({ page }, name: string) => {
  await expect(linkItemRowNamed(page, name)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then(/^Anna sees no file "([^"]*)" in the link item picker$/, async ({ page }, name: string) => {
  await expect(linkItemRowNamed(page, name)).toHaveCount(0);
});

Then(
  "Anna sees the fixed message that the file can no longer be linked without the file name",
  async ({ page }) => {
    const alert = linkItemPicker(page).getByTestId("link-picker-error");
    await expect(alert).toHaveText(FIXED_NOT_FOUND_TEXT, { timeout: LOAD_TIMEOUT_MS });
  },
);

Then("the link item picker stays open", async ({ page }) => {
  await expect(linkItemPicker(page)).toBeVisible();
});

Then("Ben sees no link item control in the linked items section", async ({ page }) => {
  await settleLinks(page);
  await expect(linkItemControl(page)).toHaveCount(0);
});

const showPickerOnCurrentLayout = async (page: Page): Promise<void> => {
  await settleLinks(page);
  if (!(await linkItemPicker(page).isVisible())) {
    await openPicker(page);
  }
  await settleMotion(page);
};

Then(
  "the screenshots of the linked items section and the link item picker are captured on desktop and phone",
  async ({ page }) => {
    await captureScreen(page, "link item picker desktop", FEATURE, () =>
      showPickerOnCurrentLayout(page),
    );
    await page.setViewportSize(PHONE_VIEWPORT);
    await captureScreen(
      page,
      "link item picker phone",
      FEATURE,
      () => showPickerOnCurrentLayout(page),
      { phone: true },
    );
  },
);

Then(
  "Anna sees the link picker types {string}, {string} and {string}",
  async ({ page }, first: string, second: string, third: string) => {
    const group = linkItemPicker(page).getByRole("group", { name: "Type of item to link" });
    for (const name of [first, second, third]) {
      await expect(group.getByRole("button", { name, exact: true })).toBeVisible();
    }
  },
);

Then(
  "Anna sees only the link picker types {string} and {string}",
  async ({ page }, first: string, second: string) => {
    const group = linkItemPicker(page).getByRole("group", { name: "Type of item to link" });
    await expect(group.getByRole("button")).toHaveCount(2);
    for (const name of [first, second]) {
      await expect(group.getByRole("button", { name, exact: true })).toBeVisible();
    }
  },
);

const chooseLinkType = async (page: Page, name: string): Promise<void> => {
  await linkItemPicker(page)
    .getByRole("group", { name: "Type of item to link" })
    .getByRole("button", { name, exact: true })
    .click();
};

const pickInNewEventModal = async (page: Page, typeName: string, title: string): Promise<void> => {
  await openPicker(page);
  await chooseLinkType(page, typeName);
  await page.getByTestId("link-picker-search").fill(title);
  await linkItemRowNamed(page, title).click();
  await expect(linkItemPicker(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
};

When("Anna chooses the type {string} in the link picker", async ({ page }, name: string) => {
  await chooseLinkType(page, name);
});

When("Anna links the event {string} in the new event modal", async ({ page }, title: string) => {
  await pickInNewEventModal(page, "Event", title);
});

When("Anna links the note {string} in the new event modal", async ({ page }, title: string) => {
  await pickInNewEventModal(page, "Note", title);
});

When(
  "Anna removes the linked item {string} in the new event modal",
  async ({ page }, title: string) => {
    await linksOf(page)
      .getByRole("button", { name: `Link actions for ${title}`, exact: true })
      .click();
    await page.getByTestId("entity-link-remove-action").click();
  },
);

When("Anna chooses the note {string} in the link picker", async ({ page }, title: string) => {
  await linkItemRowNamed(page, title).click();
  await expect(linkItemPicker(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
});

Then("Anna sees the event {string} in the link item picker", async ({ page }, title: string) => {
  await expect(linkItemRowNamed(page, title)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then("Anna sees no event {string} in the link item picker", async ({ page }, title: string) => {
  await expect(linkItemRowNamed(page, title)).toHaveCount(0);
});

When(
  "Anna opens the link item picker from the event {string} in the edit form on a phone",
  async ({ page, world }, title: string) => {
    await openEditForm(page, world, "Anna", title, PHONE_VIEWPORT);
    await openPicker(page);
  },
);

Then("Anna sees the link picker as a sheet within the phone width", async ({ page }) => {
  const box = await linkItemPicker(page).boundingBox();
  expect(box?.width ?? Number.POSITIVE_INFINITY).toBeLessThanOrEqual(PHONE_VIEWPORT.width);
});
