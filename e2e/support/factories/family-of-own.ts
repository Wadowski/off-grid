// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import { bearer } from "../family-sessions.js";
import type { ScenarioWorld } from "../fixtures.js";
import { sessionOf } from "./calendar-events.js";

export const createFamilyOfOwn = async (world: ScenarioWorld, who: string): Promise<void> => {
  const session = await sessionOf(world, who);
  const response = await world.api.post("/api/families", {
    headers: bearer(session),
    data: { name: `${who} family` },
    failOnStatusCode: false,
  });
  expect(response.status(), `${who} could not create their family`).toBe(201);
};
