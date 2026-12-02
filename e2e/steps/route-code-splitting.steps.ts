// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import type { RouteCodeReleaseGate } from "./types.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_WIDTH = 1280;
const DESKTOP_HEIGHT = 800;
const ROUTE_TIMEOUT_MS = 10_000;
const CALENDAR_CHUNK = /\/assets\/calendar-pages-[^/]+\.js$/;
const FILES_CHUNK = /\/assets\/files-pages-[^/]+\.js$/;

const createRouteCodeReleaseGate = (): RouteCodeReleaseGate => {
  let open: () => void = () => undefined;
  const promise = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { open, promise };
};

const heldCalendarChunks = new WeakMap<Page, RouteCodeReleaseGate>();
const requestedFilesChunks = new WeakMap<Page, string[]>();

const mainNavigationOf = (page: Page) => page.getByRole("navigation", { name: "Main navigation" });

const mainHeadingOf = (page: Page) => page.locator("main h1").first();

const filesLinkOf = (page: Page) =>
  mainNavigationOf(page).getByRole("link", { name: "Files", exact: true });

const recordFilesChunkRequests = (page: Page): void => {
  const requests: string[] = [];
  requestedFilesChunks.set(page, requests);
  page.on("request", (request) => {
    if (FILES_CHUNK.test(new URL(request.url()).pathname)) {
      requests.push(request.url());
    }
  });
};

const useDesktopScreen = (page: Page): Promise<void> =>
  page.setViewportSize({ width: DESKTOP_WIDTH, height: DESKTOP_HEIGHT });

Given("the code of the calendar area loads slowly", async ({ page }) => {
  const gate = createRouteCodeReleaseGate();
  heldCalendarChunks.set(page, gate);
  await page.route(CALENDAR_CHUNK, async (route) => {
    await gate.promise;
    await route.continue();
  });
});

Given("the next code load of the calendar area fails", async ({ page }) => {
  let hasFailed = false;
  await page.route(CALENDAR_CHUNK, async (route) => {
    if (hasFailed) {
      await route.continue();
      return;
    }
    hasFailed = true;
    await route.abort();
  });
});

When("Anna hovers the link to the files area on a desktop screen", async ({ page }) => {
  await useDesktopScreen(page);
  recordFilesChunkRequests(page);
  await filesLinkOf(page).hover();
});

When(
  "Anna moves keyboard focus to the link to the files area on a desktop screen",
  async ({ page }) => {
    await useDesktopScreen(page);
    recordFilesChunkRequests(page);
    await filesLinkOf(page).focus();
  },
);

When("the code of the calendar area has loaded", async ({ page }) => {
  heldCalendarChunks.get(page)?.open();
});

When("Anna chooses to try again", async ({ page }) => {
  await page
    .getByTestId("chunk-load-failed")
    .getByRole("button", { name: "Try again", exact: true })
    .click();
});

Then("a page skeleton is shown inside the app shell", async ({ page }) => {
  await expect(page.locator("main").getByTestId("route-fallback")).toBeVisible({
    timeout: ROUTE_TIMEOUT_MS,
  });
});

Then("the app navigation is still visible", async ({ page }) => {
  await expect(mainNavigationOf(page)).toBeVisible();
});

Then("the calendar agenda heading is shown", async ({ page }) => {
  await expect(page.getByTestId("route-fallback")).toHaveCount(0, { timeout: ROUTE_TIMEOUT_MS });
  await expect(mainHeadingOf(page)).toBeVisible({ timeout: ROUTE_TIMEOUT_MS });
});

Then("the code of the files area has been requested", async ({ page }) => {
  await expect
    .poll(() => requestedFilesChunks.get(page)?.length ?? 0, { timeout: ROUTE_TIMEOUT_MS })
    .toBeGreaterThan(0);
});

Then("an error says the page could not be loaded", async ({ page }) => {
  const failure = page.getByTestId("chunk-load-failed");
  await expect(failure).toBeVisible({ timeout: ROUTE_TIMEOUT_MS });
  await expect(failure).toHaveAttribute("role", "alert");
  await expect(failure).toContainText("This page could not be loaded.");
});

Then("the focus is on the heading of the calendar agenda", async ({ page }) => {
  for (let tick = 0; tick < 6; tick++) {
    const info = await page.evaluate(() => ({
      active: document.activeElement?.outerHTML.slice(0, 240) ?? null,
      h1s: [...document.querySelectorAll("main h1")].map((h) => h.outerHTML.slice(0, 120)),
      main: document.querySelector("main")?.outerHTML.slice(0, 200) ?? null,
      path: location.pathname,
    }));
    console.log("FOCUSDIAG", tick, JSON.stringify(info));
    await page.waitForTimeout(500);
  }
  await expect(mainHeadingOf(page)).toBeFocused({ timeout: ROUTE_TIMEOUT_MS });
});
