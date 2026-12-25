// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import type { ScenarioWorld } from "./fixtures.js";
import { webBaseUrl } from "./stack.js";
import { storedListNamed } from "./stored-list-named.js";

const DESKTOP_VIEWPORT = { width: 1440, height: 900 };

export const listPathOf = (world: ScenarioWorld, title: string): string => {
  const stored = storedListNamed(world, title);
  const view = stored.familyId === null ? "all" : `family-${stored.familyId}`;
  return `/lists/${view}/${encodeURIComponent(stored.id)}`;
};

export const openDesktopPath = async (page: Page, path: string): Promise<void> => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await page.goto(`${webBaseUrl()}${path}`);
};

export const listCardTitled = (page: Page, title: string): Locator =>
  page.getByTestId("list-card").filter({
    has: page.getByTestId("list-card-title").filter({ hasText: new RegExp(`^${title}$`) }),
  });

export const startNewList = async (page: Page): Promise<void> => {
  await page.getByTestId("lists-new-list").click();
  await expect(page.getByTestId("create-list-dialog")).toBeVisible();
};

export const listTitleField = (page: Page): Locator =>
  page.getByTestId("new-list-title").or(page.getByTestId("rename-list-title"));

export const addFieldOf = (page: Page): Locator =>
  page.getByRole("combobox", { name: "Add an item" });
