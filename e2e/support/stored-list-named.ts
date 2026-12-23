// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { StoredList } from "./factories/types.js";
import type { ScenarioWorld } from "./fixtures.js";

export const storedListNamed = (world: ScenarioWorld, title: string): StoredList => {
  const list = world.lists?.lists[title];
  if (list === undefined) {
    throw new Error(`The list ${title} was not set up in this scenario.`);
  }
  return list;
};
