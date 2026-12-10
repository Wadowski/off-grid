// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ScenarioWorld } from "./fixtures.js";
import type { WebAccount } from "./web-session.js";

export const ownAccountOf = (world: ScenarioWorld): WebAccount => {
  if (world.ownAccount === undefined) {
    throw new Error("No web account has been created for this scenario.");
  }
  return world.ownAccount;
};
