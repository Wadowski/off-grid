// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { eventually } from "../eventually.js";
import { sessionOf } from "../factories/calendar-events.js";
import { bearer } from "../family-sessions.js";
import type { ScenarioWorld } from "../fixtures.js";
import { MEMBER_READY_TIMEOUT_MS } from "../timing.js";
import { userIdOf } from "../user-id-of.js";

export const waitUntilListedAsTarget = async (
  world: ScenarioWorld,
  sharer: string,
  sharee: string,
): Promise<void> => {
  const session = await sessionOf(world, sharer);
  const userId = await userIdOf(world, sharee);
  await eventually(
    async () => {
      let cursor: string | null = null;
      do {
        const response = await world.api.get("/api/lists/share-targets", {
          headers: bearer(session),
          params: { query: sharee, limit: 100, ...(cursor === null ? {} : { cursor }) },
        });
        const body = (await response.json()) as {
          users: { userId: string }[];
          nextCursor: string | null;
        };
        if (body.users.some((user) => user.userId === userId)) {
          return;
        }
        cursor = body.nextCursor;
      } while (cursor !== null);
      throw new Error(`${sharee} is not yet listed as a share target`);
    },
    { timeout: MEMBER_READY_TIMEOUT_MS },
  );
};
