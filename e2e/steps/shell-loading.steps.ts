// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { registerAccount, STRONG_PASSWORD, uniqueEmail } from "../support/factories/identity.js";
import { sidebarAccountLink, signInThroughUi } from "../support/web-session.js";
import { webBaseUrl } from "../support/stack.js";

const { Given, When, Then } = createBdd(test);

const FAMILY_LIST_API = /\/api\/families(\?.*)?$/;
const REGISTRATION_STATUS_API = /\/api\/auth\/registration-status(\?.*)?$/;
const HEADER_MARK = "shellLoadingHeaderMark";
const FIRST_FAMILY_PATH = "/welcome";

type HeldRequests = { releases: Array<() => void>; released: boolean };

const heldRequests = new WeakMap<Page, HeldRequests>();

const holdRequestsMatching = async (page: Page, pattern: RegExp): Promise<void> => {
  const held: HeldRequests = { releases: [], released: false };
  heldRequests.set(page, held);
  await page.route(pattern, async (route) => {
    if (route.request().method() !== "GET" || held.released) {
      await route.continue();
      return;
    }
    await new Promise<void>((release) => held.releases.push(release));
    await route.continue();
  });
};

const releaseHeldRequests = async (page: Page): Promise<void> => {
  const held = heldRequests.get(page);
  if (held === undefined) {
    throw new Error("No request is being held for this page.");
  }
  await expect
    .poll(() => held.releases.length, { message: "no request was held" })
    .toBeGreaterThan(0);
  held.released = true;
  held.releases.splice(0).forEach((release) => release());
};

const openPathWithoutWaiting = async (page: Page, path: string): Promise<void> => {
  await page.goto(`${webBaseUrl()}${path}`, { waitUntil: "commit" });
};

Given("I am signed in as a member without a family", async ({ page, world }) => {
  const email = uniqueEmail("newcomer");
  const registration = await registerAccount(world.api, { email, displayName: "Nina Newcomer" });
  expect(registration.status, "could not create the member").toBe(201);
  world.ownAccount = { email, password: STRONG_PASSWORD, displayName: "Nina Newcomer" };
  await signInThroughUi(page, world.ownAccount);
});

Given("the family list is slow to load", async ({ page }) => {
  await holdRequestsMatching(page, FAMILY_LIST_API);
});

Given("the registration status is slow to load", async ({ page }) => {
  await holdRequestsMatching(page, REGISTRATION_STATUS_API);
});

When("I open the home page while the family list is loading", async ({ page }) => {
  await openPathWithoutWaiting(page, "/");
});

When("I open the first-family page while the family list is loading", async ({ page }) => {
  await openPathWithoutWaiting(page, FIRST_FAMILY_PATH);
});

When(
  "I open the create-account page while the registration status is loading",
  async ({ page }) => {
    await openPathWithoutWaiting(page, "/create-account");
  },
);

When("I remember the header that is on screen", async ({ page }) => {
  await expect(sidebarAccountLink(page)).toBeVisible();
  await expect(page.getByTestId("shell-content-skeleton")).toBeVisible();
  await page.getByRole("banner").evaluate((header, mark) => {
    header.setAttribute(`data-${mark}`, "kept");
  }, HEADER_MARK);
});

When("the family list finishes loading", async ({ page }) => {
  await releaseHeldRequests(page);
});

When("the registration status finishes loading", async ({ page }) => {
  await releaseHeldRequests(page);
});

Then("the header and navigation are on screen", async ({ page }) => {
  await expect(sidebarAccountLink(page)).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByTestId("app-nav")).toBeVisible();
});

Then("the page area shows a content skeleton", async ({ page }) => {
  await expect(page.getByTestId("shell-content-skeleton")).toBeVisible();
});

Then("no full-screen loader is shown", async ({ page }) => {
  await expect(page.getByTestId("session-pending")).toHaveCount(0);
});

Then("my family spaces replace the content skeleton", async ({ page }) => {
  await expect(page.getByTestId("family-space-list")).toBeVisible();
  await expect(page.getByTestId("shell-content-skeleton")).toHaveCount(0);
});

Then("the header is the same one that was on screen while loading", async ({ page }) => {
  await expect(page.getByRole("banner")).toHaveAttribute(`data-${HEADER_MARK}`, "kept");
});

Then("I am taken to the first-family page", async ({ page }) => {
  await page.waitForURL(`${webBaseUrl()}${FIRST_FAMILY_PATH}`);
});

Then("the page shows a card skeleton", async ({ page }) => {
  await expect(page.getByTestId("auth-card-skeleton")).toBeVisible();
});

Then("I see the create-account form", async ({ page }) => {
  await expect(page.getByTestId("create-account-submit")).toBeVisible();
  await expect(page.getByTestId("auth-card-skeleton")).toHaveCount(0);
});
