// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ScenarioWorld } from "../fixtures.js";
import { openedPages } from "./opened-pages.js";

export const closeOpenedPages = async (world: ScenarioWorld): Promise<void> => {
  for (const page of openedPages.get(world)?.values() ?? []) {
    await page.context().close();
  }
  openedPages.delete(world);
};
