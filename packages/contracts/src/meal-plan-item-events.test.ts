// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { addFoodMealPlanItemRequestSchema } from "./food-meal-plan-schemas.js";
import { mealPlanItemCreatedV3 } from "./meal-plan-item-created-v3.js";
import { mealPlanItemRemovedV2 } from "./meal-plan-item-removed-v2.js";

const ID = "5a0c2f3e-7d1b-4c8a-9e2f-3b4c5d6e7f80";
const OTHER_ID = "0b9d4f6e-2f0e-4d62-8d0a-0c2f6a1f3a11";

const removed = {
  itemId: ID,
  planId: ID,
  date: "2026-03-01",
  foodType: "lunch",
  startTime: "13:00",
  durationMinutes: 45,
  servings: 1,
  notes: null,
  status: "planned",
  mealId: ID,
  mealVersionId: ID,
  versionNumber: 1,
  title: "Porridge",
  version: 1,
  assigneeUserIds: [ID, OTHER_ID],
};

describe("meal plan item events with assignees", () => {
  it("accepts a removed item with its assignee ids", () => {
    expect(mealPlanItemRemovedV2.schema.parse(removed)).toEqual(removed);
  });

  it("accepts a created item with prep steps and assignee ids", () => {
    const created = { ...removed, prepSteps: [] };

    expect(mealPlanItemCreatedV3.schema.parse(created)).toEqual(created);
  });

  it("refuses a repeated assignee and an assignee name", () => {
    const repeated = { ...removed, assigneeUserIds: [ID, ID] };
    const named = { ...removed, displayName: "Anna" };

    expect(mealPlanItemRemovedV2.schema.safeParse(repeated).success).toBe(false);
    expect(mealPlanItemRemovedV2.schema.safeParse(named).success).toBe(false);
  });
});

describe("assignees of a planned meal request", () => {
  const add = { mealId: ID, foodType: "lunch" };

  it("takes assignees for a family item only", () => {
    const assignees = [{ userId: ID, servings: 0.5 }];

    expect(
      addFoodMealPlanItemRequestSchema.safeParse({ ...add, scope: "family", assignees }).success,
    ).toBe(true);
    expect(addFoodMealPlanItemRequestSchema.safeParse({ ...add, assignees: [] }).success).toBe(
      false,
    );
  });

  it("refuses the same person twice and servings of zero", () => {
    const twice = [{ userId: ID }, { userId: ID }];
    const none = [{ userId: ID, servings: 0 }];

    expect(
      addFoodMealPlanItemRequestSchema.safeParse({ ...add, scope: "family", assignees: twice })
        .success,
    ).toBe(false);
    expect(
      addFoodMealPlanItemRequestSchema.safeParse({ ...add, scope: "family", assignees: none })
        .success,
    ).toBe(false);
  });
});
