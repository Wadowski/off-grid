// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import {
  expectNoSidewaysScroll,
  expectSharedCenteredColumn,
  LAPTOP_VIEWPORT,
  measureContentPage,
  PHONE_VIEWPORT,
} from "../support/page-column.js";
import type { PageColumnMeasurement } from "../support/types.js";

const { When, Then } = createBdd(test);

const SETTINGS_PATHS = [
  "/settings",
  "/settings/profile",
  "/settings/password",
  "/settings/devices",
  "/settings/recovery-code",
  "/settings/families",
];
const FAMILY_PATHS = ["/", "/families/new"];
const CONTENT_PATHS = ["/apps", "/notifications", "/calendar/calendars", "/calendar/new"];

const measurementsByPage = new WeakMap<Page, PageColumnMeasurement[]>();

const measurementsOf = (page: Page): PageColumnMeasurement[] => {
  const measurements = measurementsByPage.get(page);
  if (measurements === undefined) {
    throw new Error("No content page has been opened in this scenario.");
  }
  return measurements;
};

const openPagesOnLaptop = async (page: Page, paths: readonly string[]) => {
  await page.setViewportSize(LAPTOP_VIEWPORT);
  const measurements: PageColumnMeasurement[] = [];
  for (const path of paths) {
    measurements.push(await measureContentPage(page, path));
  }
  measurementsByPage.set(page, measurements);
};

const openPagesOnPhone = async (page: Page, paths: readonly string[]) => {
  await page.setViewportSize(PHONE_VIEWPORT);
  const measurements: PageColumnMeasurement[] = [];
  for (const path of paths) {
    measurements.push(await measureContentPage(page, path));
  }
  measurementsByPage.set(page, measurements);
};

When("I open each settings page on a laptop", async ({ page }) => {
  await openPagesOnLaptop(page, SETTINGS_PATHS);
});

When("I open each family page on a laptop", async ({ page }) => {
  await openPagesOnLaptop(page, FAMILY_PATHS);
});

When("I open each content page on a laptop", async ({ page }) => {
  await openPagesOnLaptop(page, [...CONTENT_PATHS]);
});

When("I open each settings page on a phone", async ({ page }) => {
  await openPagesOnPhone(page, SETTINGS_PATHS);
});

When("I open each family page on a phone", async ({ page }) => {
  await openPagesOnPhone(page, FAMILY_PATHS);
});

When("I open each content page on a phone", async ({ page }) => {
  await openPagesOnPhone(page, [...CONTENT_PATHS]);
});

Then("every opened page shows one centered column of the shared width", async ({ page }) => {
  expectSharedCenteredColumn(measurementsOf(page));
});

Then("no opened page scrolls sideways", async ({ page }) => {
  expectNoSidewaysScroll(measurementsOf(page));
});
