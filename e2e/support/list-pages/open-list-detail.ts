// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { DESKTOP_VIEWPORT } from "../event-links-ui.js";
import type { ScenarioWorld } from "../fixtures.js";
import { webBaseUrl } from "../stack.js";
import { storedListNamed } from "../stored-list-named.js";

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
