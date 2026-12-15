// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { fillEventTimes } from "../support/event-times.js";
import { test } from "../support/fixtures.js";
import {
  DESKTOP_VIEWPORT,
  LOAD_TIMEOUT_MS,
  PHONE_VIEWPORT,
  accountOf,
  detailsOf,
  goToDetails,
  linksOf,
  newEventModalOf,
  openDetails,
  openEditForm,
  settleLinks,
  settledLinkListForCapture,
  settledLinksForCapture,
} from "../support/event-links-ui.js";
import { endpointNamed, familyCalendarOf } from "../support/link-scenario.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "calendar-event-links-ui";
const AGENDA_PATH = "/calendar/agenda";

When(
  /^(Anna|Ben) opens the event "([^"]*)" in the details on a desktop$/,
  async ({ page, world }, who: string, title: string) => {
    await openDetails(page, world, who, title, DESKTOP_VIEWPORT);
    await captureScreen(page, `${who} linked items ${title}`, FEATURE, () =>
      settledLinksForCapture(page),
    );
  },
);

When(
  /^Anna opens the event "([^"]*)" in the details on a phone$/,
  async ({ page, world }, title: string) => {
    await openDetails(page, world, "Anna", title, PHONE_VIEWPORT);
    await captureScreen(page, `phone linked items ${title}`, FEATURE, () =>
      settledLinkListForCapture(page),
    );
  },
);

When(
  /^Anna opens the event "([^"]*)" in the details again on a (desktop|phone)$/,
  async ({ page, world }, title: string, device: string) => {
    await goToDetails(page, world, title, device === "phone" ? PHONE_VIEWPORT : DESKTOP_VIEWPORT);
  },
);

When("Anna signs in the browser", async ({ page, world }) => {
  await signInThroughUi(page, accountOf(world, "Anna"));
});

Then(
  /^(Anna|Ben) sees the linked items section listing the file "([^"]*)"$/,
  async ({ page }, _who: string, name: string) => {
    await expect(linksOf(page).getByText(name, { exact: true })).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

Then(
  /^(Anna|Ben) sees the linked items section without the file "([^"]*)"$/,
  async ({ page }, _who: string, name: string) => {
    await expect(linksOf(page).getByText(name, { exact: true })).toHaveCount(0);
  },
);

Then(/^Anna sees "([^"]*)" in the linked items section$/, async ({ page }, text: string) => {
  await expect(linksOf(page).getByText(text, { exact: true })).toBeVisible({
    timeout: LOAD_TIMEOUT_MS,
  });
});

Then(
  /^Anna sees the file "([^"]*)" under "File" and the event "([^"]*)" under "Event"$/,
  async ({ page }, file: string, event: string) => {
    const list = linksOf(page).getByTestId("entity-link-list");
    await expect(list.getByRole("button", { name: `${file}, File`, exact: true })).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
    await expect(list.getByRole("button", { name: `${event}, Event`, exact: true })).toBeVisible();
  },
);

When("Anna signs out in the browser", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/settings`);
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.getByTestId("sign-in-submit")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then(
  "Anna sees the linked items section at phone width without horizontal scroll",
  async ({ page }) => {
    await expect(linksOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
    expect(await page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")).toBe(
      true,
    );
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await captureScreen(page, "phone linked items section", FEATURE, () =>
      settledLinkListForCapture(page),
    );
  },
);

When(
  /^Anna opens the linked item "([^"]*)" in the linked items section$/,
  async ({ page }, name: string) => {
    await linksOf(page)
      .getByRole("button", { name: `${name}, File`, exact: true })
      .click();
  },
);

Then(/^Anna sees the file details of "([^"]*)"$/, async ({ page, world }, name: string) => {
  const { entityId } = await endpointNamed(world, name);
  await expect(page.getByTestId("file-details-page")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await expect
    .poll(() => new URL(page.url()).pathname)
    .toMatch(new RegExp(`/files/[^/]+/file/${entityId}$`));
});

Given(/^Anna has the family calendar of "([^"]*)"$/, async ({ world }, family: string) => {
  await familyCalendarOf(world, family);
});

When(
  /^Anna opens the edit form of the event "([^"]*)" on a (desktop|phone)$/,
  async ({ page, world }, title: string, device: string) => {
    await openEditForm(
      page,
      world,
      "Anna",
      title,
      device === "phone" ? PHONE_VIEWPORT : DESKTOP_VIEWPORT,
    );
  },
);

When("Anna saves the event in the edit form", async ({ page }) => {
  const modal = newEventModalOf(page);
  await modal.getByRole("button", { name: "Save", exact: true }).click();
  await expect(modal).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
});

When("Anna creates the event {string} in the new event modal", async ({ page }, title: string) => {
  const modal = newEventModalOf(page);
  await modal.getByLabel("Title", { exact: true }).fill(title);
  await fillEventTimes(page, { startTime: "09:00", endTime: "10:00" });
  await modal.getByRole("button", { name: "Create Event", exact: true }).click();
  await expect(modal).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
});

When(
  /^Anna opens the event "([^"]*)" from the agenda on a desktop$/,
  async ({ page }, title: string) => {
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await page.goto(`${webBaseUrl()}${AGENDA_PATH}`);
    await page.getByText(title, { exact: true }).first().click();
    await expect(detailsOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
    await settleLinks(page);
  },
);
