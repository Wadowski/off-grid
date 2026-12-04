// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { holdGetUntilReleased } from "../support/hold-get-until-released.js";
import { registryOf } from "../support/held-get-registry.js";
import { releaseHeld } from "../support/release-held-get.js";
import { test } from "../support/fixtures.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Loading skeletons on the settings and admin screens";
const SESSIONS_ROUTE = /\/api\/me\/sessions$/;
const VERSION_ROUTE = /\/api\/system\/version$/;
const UPDATE_ROUTE = /\/api\/system\/update$/;
const ADMIN_USERS_ROUTE = /\/api\/admin\/users$/;
const ADMIN_SETTINGS_ROUTE = /\/api\/admin\/instance-settings$/;
const MAIL_ROUTE = /\/api\/admin\/mail-settings$/;
const DEVICES_KEY = "devices";
const VERSION_KEY = "version";
const UPDATE_KEY = "update";
const ADMIN_USERS_KEY = "users";
const ADMIN_SETTINGS_KEY = "settings";
const MAIL_KEY = "mail";
const DEVICES_HEADING = "Devices and sessions";
const RUNNING_VERSION_TEXT = "Running version";
const SKELETON_SELECTOR = '[data-testid*="skeleton"]';

const headingTops = new WeakMap<Page, number>();

const failFirstThenHold = async (page: Page, key: string, pattern: RegExp): Promise<void> => {
  const released = new Promise<void>((resolve) => {
    registryOf(page).set(key, resolve);
  });
  let failed = false;
  await page.route(pattern, async (route) => {
    if (route.request().method() !== "GET") {
      await route.continue();
      return;
    }
    if (!failed) {
      failed = true;
      await route.abort();
      return;
    }
    await released;
    await route.continue();
  });
};

const deviceHeading = (page: Page) => page.getByRole("heading", { name: DEVICES_HEADING });

Given("the devices load slowly", async ({ page }) => {
  await holdGetUntilReleased(page, DEVICES_KEY, SESSIONS_ROUTE);
});

Given("the version loads slowly", async ({ page }) => {
  await holdGetUntilReleased(page, VERSION_KEY, VERSION_ROUTE);
});

Given("the admin page loads slowly", async ({ page }) => {
  await holdGetUntilReleased(page, ADMIN_USERS_KEY, ADMIN_USERS_ROUTE);
  await holdGetUntilReleased(page, ADMIN_SETTINGS_KEY, ADMIN_SETTINGS_ROUTE);
});

Given("the update status loads slowly", async ({ page }) => {
  await holdGetUntilReleased(page, UPDATE_KEY, UPDATE_ROUTE);
});

Given("the mail settings load slowly", async ({ page }) => {
  await holdGetUntilReleased(page, MAIL_KEY, MAIL_ROUTE);
});

Given("the admin page fails to load once and then loads slowly", async ({ page }) => {
  await failFirstThenHold(page, ADMIN_USERS_KEY, ADMIN_USERS_ROUTE);
  await holdGetUntilReleased(page, ADMIN_SETTINGS_KEY, ADMIN_SETTINGS_ROUTE);
});

When("I open the devices page", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/settings/devices`);
});

When("I open the admin email settings page", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/admin/email`);
});

When("I open the apps page", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/apps`);
});

Then("the devices page shows the device skeleton", async ({ page }) => {
  await expect(page.getByTestId("settings-devices-skeleton")).toBeVisible();
  await captureScreen(page, "settings-devices-loading", FEATURE);
});

When("I record the position of the devices heading", async ({ page }) => {
  const box = await deviceHeading(page).boundingBox();
  expect(box, "the devices heading must be laid out before the devices arrive").not.toBeNull();
  headingTops.set(page, box?.y ?? 0);
});

When("the devices finish loading", async ({ page }) => {
  releaseHeld(page, DEVICES_KEY);
});

Then("the devices list shows this device", async ({ page }) => {
  await expect(page.getByTestId("settings-device-list")).toBeVisible();
});

Then("the devices heading has not moved", async ({ page }) => {
  await expect
    .poll(async () =>
      Math.abs(((await deviceHeading(page).boundingBox())?.y ?? 0) - (headingTops.get(page) ?? 0)),
    )
    .toBeLessThanOrEqual(1);
});

Then("the settings page shows the version skeleton", async ({ page }) => {
  await expect(page.getByTestId("settings-version-skeleton")).toBeVisible();
});

When("the version finishes loading", async ({ page }) => {
  releaseHeld(page, VERSION_KEY);
});

Then("the settings page shows the running version", async ({ page }) => {
  await expect(page.getByTestId("settings-version")).toContainText("Offgrid version");
});

Then("the admin page shows the admin skeleton", async ({ page }) => {
  await expect(page.getByTestId("admin-skeleton")).toBeVisible();
  await captureScreen(page, "admin-loading", FEATURE);
});

Then("the admin page shows the update skeleton", async ({ page }) => {
  await expect(page.getByTestId("admin-update-skeleton")).toBeVisible();
});

When("the admin page finishes loading", async ({ page }) => {
  releaseHeld(page, ADMIN_USERS_KEY);
  releaseHeld(page, ADMIN_SETTINGS_KEY);
});

Then("I see the admin registration, people, mail and update sections", async ({ page }) => {
  await expect(page.getByTestId("admin-skeleton")).toHaveCount(0);
  await expect(page.getByText(RUNNING_VERSION_TEXT)).toBeVisible();
});

When("the update status finishes loading", async ({ page }) => {
  releaseHeld(page, UPDATE_KEY);
});

Then("the update section shows the running version", async ({ page }) => {
  await expect(page.getByText(RUNNING_VERSION_TEXT)).toBeVisible();
});

Then("the admin email page shows the skeleton with the field labels", async ({ page }) => {
  await expect(page.getByTestId("admin-email-skeleton")).toBeVisible();
  await expect(page.getByText("Email address")).toBeVisible();
  await expect(page.getByText("App password")).toBeVisible();
  await captureScreen(page, "admin-email-loading", FEATURE);
});

When("the mail settings finish loading", async ({ page }) => {
  releaseHeld(page, MAIL_KEY);
});

Then("I see the admin email form", async ({ page }) => {
  await expect(page.getByTestId("admin-email-form")).toBeVisible();
});

Then("I do not see any loading text on the apps page", async ({ page }) => {
  await expect(page.getByText(/^Loading/)).toHaveCount(0);
});

Then("the apps page shows no skeleton", async ({ page }) => {
  await expect(page.locator(SKELETON_SELECTOR)).toHaveCount(0);
});
