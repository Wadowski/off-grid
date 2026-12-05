// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { bearer } from "../support/family-sessions.js";
import { rowActivatorNamed } from "../support/files-table.js";
import { endpointNamed } from "../support/link-scenario.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";

const { When, Then } = createBdd(test);

const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 390, height: 844 };
const LOAD_TIMEOUT_MS = 15_000;

const pickerOf = (page: Page): Locator => page.getByTestId("link-event-picker");

const eventRowOf = (page: Page, title: string): Locator =>
  pickerOf(page).getByRole("button", { name: new RegExp(`^${title}`) });

const signInAsAnna = async (page: Page, world: ScenarioWorld): Promise<void> => {
  const anna = world.people?.anna;
  expect(anna, "Anna must be signed in before this step").toBeDefined();
  await signInThroughUi(page, {
    email: anna?.email ?? "",
    password: anna?.password ?? "",
    displayName: "Anna",
  });
};

const driveIdOfFile = async (world: ScenarioWorld, fileName: string): Promise<string> => {
  const session = await sessionOf(world, "Anna");
  const { entityId } = await endpointNamed(world, fileName);
  const response = await world.api.get(`/api/files/${entityId}`, {
    headers: bearer(session),
    failOnStatusCode: false,
  });
  expect(response.status(), `${fileName} could not be read`).toBe(200);
  return ((await response.json()) as { file: { driveId: string } }).file.driveId;
};

const openLinksTab = async (page: Page): Promise<void> => {
  await page.getByTestId("segmented-option-links").click();
  await expect(page.getByTestId("file-links-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

const openDetailsPage = async (
  page: Page,
  world: ScenarioWorld,
  fileName: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await signInAsAnna(page, world);
  const driveId = await driveIdOfFile(world, fileName);
  const { entityId } = await endpointNamed(world, fileName);
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}/files/${driveId}/file/${entityId}`);
  await expect(page.getByTestId("file-details-page")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await openLinksTab(page);
};

const openPicker = async (page: Page): Promise<void> => {
  await page.getByTestId("file-links-add").click();
  await expect(pickerOf(page)).toBeVisible();
  await expect(page.getByTestId("link-event-picker-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

const chooseEvent = async (page: Page, title: string): Promise<void> => {
  await eventRowOf(page, title).click();
  await expect(pickerOf(page)).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
};

When(
  /^Anna links the file "([^"]*)" to the event "([^"]*)" from the Links tab of the file details$/,
  async ({ page, world }, fileName: string, eventTitle: string) => {
    await openDetailsPage(page, world, fileName, DESKTOP_VIEWPORT);
    await openPicker(page);
    await chooseEvent(page, eventTitle);
  },
);

When(
  /^Anna opens the Links tab of "([^"]*)" in the files table on a desktop screen$/,
  async ({ page, world }, fileName: string) => {
    await signInAsAnna(page, world);
    const driveId = await driveIdOfFile(world, fileName);
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await page.goto(`${webBaseUrl()}/files/${driveId}`);
    await rowActivatorNamed(page, fileName).click();
    await expect(page.getByTestId("file-details-panel")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
    await openLinksTab(page);
  },
);

When(
  /^Anna opens the Links tab of the details of "([^"]*)" on a phone$/,
  async ({ page, world }, fileName: string) => {
    await openDetailsPage(page, world, fileName, PHONE_VIEWPORT);
  },
);

When("Anna opens the link picker", async ({ page }) => {
  await openPicker(page);
});

When(/^Anna chooses the event "([^"]*)" in the link picker$/, async ({ page }, title: string) => {
  await chooseEvent(page, title);
});

When(/^Anna searches the link picker for "([^"]*)"$/, async ({ page }, text: string) => {
  await page.getByTestId("link-event-picker-search").fill(text);
});

Then(/^the link picker lists the event "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(eventRowOf(page, title)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then(/^the link picker does not list the event "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(eventRowOf(page, title)).toHaveCount(0);
});

Then(/^the link picker shows the event "([^"]*)" as linked$/, async ({ page }, title: string) => {
  const row = eventRowOf(page, title);
  await expect(row).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await expect(row).toHaveAttribute("aria-disabled", "true");
  await expect(row).toContainText("Linked");
});

Then("the link picker fits the phone width without a horizontal scroll", async ({ page }) => {
  expect(await page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")).toBe(
    true,
  );
  const box = await pickerOf(page).boundingBox();
  expect(box?.width ?? 0).toBeLessThanOrEqual(PHONE_VIEWPORT.width);
});

Then(
  /^the Links tab of the details lists the event "([^"]*)"$/,
  async ({ page }, title: string) => {
    await expect(
      page.getByTestId("entity-link-list").getByRole("listitem").filter({ hasText: title }),
    ).toHaveCount(1, { timeout: LOAD_TIMEOUT_MS });
  },
);
