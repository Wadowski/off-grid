// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { sessionOf } from "./factories/calendar-events.js";
import { listListItemsAs } from "./factories/lists.js";
import type { ScenarioWorld } from "./fixtures.js";
import { MEMBER_READY_TIMEOUT_MS } from "./timing.js";

export const waitUntilFamilyListReadable = async (
  world: ScenarioWorld,
  listId: string,
  familyId: string,
  family: string,
): Promise<void> => {
  for (const who of world.calendarEvents?.members?.[family] ?? []) {
    const session = await sessionOf(world, who);
    await expect
      .poll(async () => (await listListItemsAs(world.api, session, listId, familyId)).status, {
        timeout: MEMBER_READY_TIMEOUT_MS,
      })
      .toBe(200);
  }
};
