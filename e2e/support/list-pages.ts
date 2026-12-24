// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { DESKTOP_VIEWPORT } from "./event-links-ui.js";
import type { ScenarioWorld } from "./fixtures.js";
import { webBaseUrl } from "./stack.js";
import { storedListNamed } from "./stored-list-named.js";

export const ADD_FIELD_NAME = "Add an item";

export const cardTitled = (page: Page, title: string): Locator =>
  page.getByTestId("list-card").filter({
    has: page.getByTestId("list-card-title").filter({ hasText: new RegExp(`^${title}$`) }),
  });

export const itemRowOf = (page: Page, text: string): Locator =>
  page
    .locator('[data-testid="list-item-row"], [data-testid="mobile-item-row"]')
    .filter({ hasText: text });

export const openListDetail = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  viewport = DESKTOP_VIEWPORT,
): Promise<void> => {
  const list = storedListNamed(world, title);
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}/lists/all/${encodeURIComponent(list.id)}`);
  await expect(
    page.getByTestId("list-detail-header").or(page.getByTestId("lists-mobile-detail")),
  ).toBeVisible();
};

export const openListsPage = async (page: Page, path = "/lists/all"): Promise<void> => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  const listed = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" && new URL(response.url()).pathname === "/api/lists",
  );
  await page.goto(`${webBaseUrl()}${path}`);
  await listed;
};

export const refocus = async (page: Page): Promise<void> => {
  await page.evaluate("window.dispatchEvent(new Event('focus'))");
};
