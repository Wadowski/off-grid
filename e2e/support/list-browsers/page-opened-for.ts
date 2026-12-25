// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import type { ScenarioWorld } from "../fixtures.js";
import { openedPages } from "./opened-pages.js";

export const pageOpenedFor = (world: ScenarioWorld, who: string): Page => {
  const page = openedPages.get(world)?.get(who);
  if (page === undefined) {
    throw new Error(`${who} has not opened a browser in this scenario.`);
  }
  return page;
};
