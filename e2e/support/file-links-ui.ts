// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { accountOf, driveIdOf, LOAD_TIMEOUT_MS } from "./event-links-ui.js";
import type { ScenarioWorld } from "./fixtures.js";
import { endpointNamed } from "./link-scenario.js";
import { webBaseUrl } from "./stack.js";
import { signInThroughUi } from "./web-session.js";

export const openLinksTab = async (page: Page): Promise<void> => {
  await page.getByTestId("segmented-option-links").click();
  await expect(page.getByTestId("file-links-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

export const openFileDetailsPage = async (
  page: Page,
  world: ScenarioWorld,
  fileName: string,
  viewport: { width: number; height: number },
  who = "Anna",
): Promise<void> => {
  await signInThroughUi(page, accountOf(world, who));
  const driveId = await driveIdOf(world, fileName);
  const { entityId } = await endpointNamed(world, fileName);
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}/files/${driveId}/file/${entityId}`);
  await expect(page.getByTestId("file-details-page")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await openLinksTab(page);
};
