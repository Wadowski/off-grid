// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { DESKTOP_VIEWPORT } from "../event-links-ui.js";
import { webBaseUrl } from "../stack.js";

export const openListsPage = async (page: Page, path = "/lists/all"): Promise<void> => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  const listed = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" && new URL(response.url()).pathname === "/api/lists",
  );
  await page.goto(`${webBaseUrl()}${path}`);
  await listed;
};
