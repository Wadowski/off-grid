// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { sessionOf } from "./factories/calendar-events.js";
import { shareListAs } from "./factories/lists.js";
import type { ScenarioWorld } from "./fixtures.js";
import { storedListNamed } from "./stored-list-named.js";
import { userIdOf } from "./user-id-of.js";

export const shareListForViewing = async (
  world: ScenarioWorld,
  owner: string,
  title: string,
  target: string,
): Promise<void> => {
  const session = await sessionOf(world, owner);
  const listId = storedListNamed(world, title).id;
  const sharedWithUserId = await userIdOf(world, target);
  await expect
    .poll(
      async () =>
        (
          await shareListAs(world.api, session, listId, {
            sharedWithUserId,
            accessType: "view",
          })
        ).status,
      { message: `${owner} could not share ${title} with ${target}`, timeout: 20_000 },
    )
    .toBe(201);
};
