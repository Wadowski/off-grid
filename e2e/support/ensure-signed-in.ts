// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { ensureOwnFamily } from "./ensure-own-family.js";
import { accountOf, DESKTOP_VIEWPORT } from "./event-links-ui.js";
import type { ScenarioWorld } from "./fixtures.js";
import { signInThroughUi } from "./web-session.js";

const signedInPages = new WeakSet<Page>();

export const ensureSignedIn = async (
  page: Page,
  world: ScenarioWorld,
  who = "Anna",
): Promise<void> => {
  if (world.ownAccount !== undefined || signedInPages.has(page)) {
    return;
  }
  await ensureOwnFamily(world, who);
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await signInThroughUi(page, accountOf(world, who));
  signedInPages.add(page);
};
