// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toViewListCount } from "./to-view-list-count.js";
import type { ListCounts } from "./types.js";

const counts = {
  all: 5,
  general: 3,
  shopping: 2,
  personal: 4,
  families: [{ familyId: "f1", count: 1 }],
  trash: 0,
} as unknown as ListCounts;

describe("toViewListCount", () => {
  it.each([
    ["all", 5],
    ["general", 3],
    ["shopping", 2],
    ["personal", 4],
    ["family-f1", 1],
    ["family-f2", 0],
  ])("counts the lists of the %s view", (view, expected) => {
    expect(toViewListCount(counts, view)).toBe(expected);
  });
});
