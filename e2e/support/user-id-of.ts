// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sessionOf } from "./factories/calendar-events.js";
import type { ScenarioWorld } from "./fixtures.js";

export const userIdOf = async (world: ScenarioWorld, who: string): Promise<string> =>
  (await sessionOf(world, who)).userId;
