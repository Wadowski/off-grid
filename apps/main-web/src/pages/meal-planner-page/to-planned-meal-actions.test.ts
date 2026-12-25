// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { PlannerItem } from "../../food/types.js";
import { toPlannedMealActions } from "./to-planned-meal-actions.js";

const handlers = { onView: vi.fn(), onMove: vi.fn(), onRemove: vi.fn() };

const idsFor = (canEdit: boolean) =>
  toPlannedMealActions({ id: "item", canEdit } as unknown as PlannerItem, handlers).map(
    (action) => action.id,
  );

describe("toPlannedMealActions", () => {
  it("offers to view, move and remove a meal the person can change", () => {
    expect(idsFor(true)).toEqual(["view", "move", "remove"]);
  });

  it("offers only to view a meal the person cannot change", () => {
    expect(idsFor(false)).toEqual(["view"]);
  });
});
