// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import {
  DESKTOP_VIEWPORT,
  LOAD_TIMEOUT_MS,
  PHONE_VIEWPORT,
  linksOf,
  openDetails,
  settledLinkListForCapture,
  settledLinksForCapture,
} from "../support/event-links-ui.js";
import { endpointNamed } from "../support/link-scenario.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";

const { When, Then } = createBdd(test);

const FEATURE = "calendar-event-links-ui";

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
