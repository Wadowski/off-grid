// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { webBaseUrl } from "./stack.js";

export const FILES_PATH_PATTERN = /^\/files(\/[^/]+\/folder)?$/;
export const NOTES_PATH_PATTERN = /^\/notes(\/.*)?$/;
export const LISTS_PATH_PATTERN = /^\/lists(\/.*)?$/;

const PATH_PATTERN_BY_DESTINATION = new Map<string, RegExp>([
  ["Files", FILES_PATH_PATTERN],
  ["Notes", NOTES_PATH_PATTERN],
  ["Lists", LISTS_PATH_PATTERN],
]);

export const openFromMainNavigation = async (page: Page, destination: string): Promise<void> => {
  const pathPattern = PATH_PATTERN_BY_DESTINATION.get(destination);
  if (pathPattern === undefined) {
    throw new Error(`No main navigation destination named "${destination}".`);
  }
  await page.goto(`${webBaseUrl()}/`);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: destination, exact: true })
    .click();
  await expect.poll(() => new URL(page.url()).pathname).toMatch(pathPattern);
};
