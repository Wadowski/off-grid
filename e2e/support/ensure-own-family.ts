// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { sessionOf } from "./factories/calendar-events.js";
import { createFamilyOfOwn } from "./factories/family-of-own.js";
import { bearer } from "./family-sessions.js";
import type { ScenarioWorld } from "./fixtures.js";

export const ensureOwnFamily = async (world: ScenarioWorld, who: string): Promise<void> => {
  const response = await world.api.get("/api/families", {
    headers: bearer(await sessionOf(world, who)),
    failOnStatusCode: false,
  });
  expect(response.status(), `the families of ${who} could not be read`).toBe(200);
  const { families } = (await response.json()) as { families: unknown[] };
  if (families.length === 0) {
    await createFamilyOfOwn(world, who);
  }
};
