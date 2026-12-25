// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Browser, Page } from "@playwright/test";
import { ensureOwnFamily } from "../ensure-own-family.js";
import { accountOf, DESKTOP_VIEWPORT } from "../event-links-ui.js";
import type { ScenarioWorld } from "../fixtures.js";
import { webBaseUrl } from "../stack.js";
import { signInThroughUi } from "../web-session.js";
import { openedPages } from "./opened-pages.js";

export const openListsAs = async (
  browser: Browser,
  world: ScenarioWorld,
  who: string,
): Promise<Page> => {
  const pages = openedPages.get(world) ?? new Map<string, Page>();
  openedPages.set(world, pages);
  const known = pages.get(who);
  if (known !== undefined) {
    return known;
  }
  await ensureOwnFamily(world, who);
  const context = await browser.newContext({
    viewport: DESKTOP_VIEWPORT,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await signInThroughUi(page, accountOf(world, who));
  await page.goto(`${webBaseUrl()}/lists/all`);
  pages.set(who, page);
  return page;
};
