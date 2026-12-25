// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { listListItemsAs } from "./factories/lists.js";
import type { Session } from "./factories/instance-admin.js";
import type { ScenarioWorld } from "./fixtures.js";
import type { ListedItem } from "./types.js";

export const listedItemOf = async (
  world: ScenarioWorld,
  session: Session,
  text: string,
): Promise<ListedItem> => {
  for (const list of Object.values(world.lists?.lists ?? {})) {
    const response = await listListItemsAs(world.api, session, list.id, list.familyId);
    expect(response.status, `the items of ${list.title} could not be read`).toBe(200);
    const { items } = response.body as { items: ListedItem["item"][] };
    const item = items.find((candidate) => candidate.text === text);
    if (item !== undefined) {
      return { list, item };
    }
  }
  throw new Error(`No list of this scenario has the item ${text}.`);
};
