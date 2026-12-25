// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toPlannerItems } from "./to-planner-items.js";
import type { FoodMealPlan } from "./types.js";

const planOf = (scope: string, canEdit: boolean, id: string) =>
  ({ scope, canEdit, items: [{ id }] }) as unknown as FoodMealPlan;

describe("toPlannerItems", () => {
  it("lists the items of every plan with the scope and edit right of their plan", () => {
    expect(
      toPlannerItems([planOf("personal", true, "a"), planOf("family", false, "b")]),
    ).toEqual([
      { id: "a", scope: "personal", canEdit: true },
      { id: "b", scope: "family", canEdit: false },
    ]);
  });
});
