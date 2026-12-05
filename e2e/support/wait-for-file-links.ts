// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { eventually } from "./eventually.js";
import { bearer } from "./family-sessions.js";
import type { Session } from "./factories/instance-admin.js";
import { expect, type ScenarioWorld } from "./fixtures.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "./timing.js";

export const waitForFileLinks = async (
  world: ScenarioWorld,
  session: Session,
  fileId: string,
): Promise<void> => {
  await eventually(
    async () => {
      const response = await world.api.get(`/api/links?entityType=file&entityId=${fileId}`, {
        headers: bearer(session),
        failOnStatusCode: false,
      });
      expect(response.status(), "the links of the file are not readable yet").toBe(200);
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
};
