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
const NOTES_CHUNK = /\/assets\/notes-pages-[^/]+\.js$/;
const LISTS_CHUNK = /\/assets\/lists-pages-[^/]+\.js$/;

const AREA_LINKS: Record<string, { linkName: string; chunk: RegExp }> = {
  files: { linkName: "Files", chunk: FILES_CHUNK },
  notes: { linkName: "Notes", chunk: NOTES_CHUNK },
  lists: { linkName: "Lists", chunk: LISTS_CHUNK },
};

const createRouteCodeReleaseGate = (): RouteCodeReleaseGate => {
  let open: () => void = () => undefined;
  const promise = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { open, promise };
};

const heldCalendarChunks = new WeakMap<Page, RouteCodeReleaseGate>();
const requestedAreaChunks = new WeakMap<Page, Map<string, string[]>>();

const mainNavigationOf = (page: Page) => page.getByRole("navigation", { name: "Main navigation" });

const mainHeadingOf = (page: Page) => page.locator("main h1").first();

const areaOf = (area: string): { linkName: string; chunk: RegExp } => {
  const entry = AREA_LINKS[area];
  if (entry === undefined) {
    throw new Error(`Unknown route area "${area}".`);
  }
  return entry;
};

const areaLinkOf = (page: Page, area: string) =>
  mainNavigationOf(page).getByRole("link", { name: areaOf(area).linkName, exact: true });

const recordAreaChunkRequests = (page: Page, area: string): void => {
  const requests: string[] = [];
  const { chunk } = areaOf(area);
  const byArea = requestedAreaChunks.get(page) ?? new Map<string, string[]>();
  byArea.set(area, requests);
  requestedAreaChunks.set(page, byArea);
  page.on("request", (request) => {
    if (chunk.test(new URL(request.url()).pathname)) {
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

When(
  /^Anna hovers the link to the (files|notes|lists) area on a desktop screen$/,
  async ({ page }, area: string) => {
    await useDesktopScreen(page);
    recordAreaChunkRequests(page, area);
    await areaLinkOf(page, area).hover();
  },
);

When(
  /^Anna moves keyboard focus to the link to the (files|notes|lists) area on a desktop screen$/,
  async ({ page }, area: string) => {
    await useDesktopScreen(page);
    recordAreaChunkRequests(page, area);
    await areaLinkOf(page, area).focus();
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

Then(
  /^the code of the (files|notes|lists) area has been requested$/,
  async ({ page }, area: string) => {
    await expect
      .poll(() => requestedAreaChunks.get(page)?.get(area)?.length ?? 0, {
        timeout: ROUTE_TIMEOUT_MS,
      })
      .toBeGreaterThan(0);
  },
);

Then("an error says the page could not be loaded", async ({ page }) => {
  const failure = page.getByTestId("chunk-load-failed");
  await expect(failure).toBeVisible({ timeout: ROUTE_TIMEOUT_MS });
  await expect(failure).toHaveAttribute("role", "alert");
  await expect(failure).toContainText("This page could not be loaded.");
});
