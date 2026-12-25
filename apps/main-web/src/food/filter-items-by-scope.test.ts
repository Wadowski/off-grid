// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { filterItemsByScope } from "./filter-items-by-scope.js";
import type { PlannerItem } from "./types.js";

const items = [{ scope: "personal" }, { scope: "family" }] as unknown as PlannerItem[];

describe("filterItemsByScope", () => {
  it("keeps private meals for mine, family meals for family and both for all", () => {
    expect(filterItemsByScope(items, "mine")).toEqual([items[0]]);
    expect(filterItemsByScope(items, "family")).toEqual([items[1]]);
    expect(filterItemsByScope(items, "all")).toEqual(items);
  });
});
