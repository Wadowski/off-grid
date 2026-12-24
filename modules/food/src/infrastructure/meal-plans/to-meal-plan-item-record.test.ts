// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { MealPlanItemRow } from "../../types.js";
import { toMealPlanItemRecord } from "./to-meal-plan-item-record.js";

const row: MealPlanItemRow = {
  id: "3b8b6a52-3d6f-4c9e-9a4e-1f0c2d4b5a61",
  userId: "7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
  familyId: null,
  assignees: [],
  mealPlanId: "9c1f2e3d-4a5b-4c6d-8e7f-0a1b2c3d4e5f",
  mealVersionId: "2e3d4c5b-6a79-4889-9bac-1d2e3f4a5b6c",
  foodType: "lunch",
  startTime: new Date("1970-01-01T13:45:00.000Z"),
  durationMinutes: 45,
  servings: 2,
  notes: "Extra lemon",
  status: "planned",
  version: 3,
  createdAt: new Date("2026-03-01T08:00:00.000Z"),
  updatedAt: new Date("2026-03-02T08:00:00.000Z"),
  plan: { planDate: new Date("2026-03-01T00:00:00.000Z") },
  mealVersion: {
    id: "2e3d4c5b-6a79-4889-9bac-1d2e3f4a5b6c",
    mealId: "1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b",
    versionNumber: 1,
    title: "Porridge",
    servings: 2,
    translations: [{ locale: "pl", title: "Owsianka" }],
    steps: [
      { sortOrder: 2, durationMinutes: null, prepLeadTimeMinutes: 240, prepLabel: "Soak oats" },
    ],
    meal: {
      archivedAt: null,
      currentVersion: { versionNumber: 2 },
    },
  },
};

describe("toMealPlanItemRecord", () => {
  it("maps the stored row to the plan item with its date, time and version numbers", () => {
    const owner = { userId: row.userId as string, familyId: null };
    const audience = { memberIds: [], displayNames: new Map([[owner.userId, "Anna"]]) };

    expect(toMealPlanItemRecord(row, audience)).toEqual({
      id: row.id,
      owner,
      everyone: false,
      assignees: [{ userId: owner.userId, displayName: "Anna", servings: null }],
      assigneeUserIds: [owner.userId],
      planId: row.mealPlanId,
      planDate: "2026-03-01",
      foodType: "lunch",
      startTime: "13:45",
      durationMinutes: 45,
      servings: 2,
      notes: "Extra lemon",
      status: "planned",
      mealId: row.mealVersion.mealId,
      mealVersionId: row.mealVersionId,
      versionNumber: 1,
      latestVersionNumber: 2,
      baseTitle: "Porridge",
      translations: [{ locale: "pl", title: "Owsianka" }],
      prepSteps: [{ position: 2, label: "Soak oats", leadTimeMinutes: 240, durationMinutes: null }],
      version: 3,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  });

  it("names the chosen family members who are still there, with their servings", () => {
    const familyRow: MealPlanItemRow = {
      ...row,
      userId: null,
      familyId: "4b2c3d4e-5f6a-4b7c-9d8e-0f1a2b3c4d5e",
      assignees: [
        { memberUserId: "ben", servings: { toNumber: () => 0.5 } },
        { memberUserId: "gone", servings: null },
      ],
    };
    const audience = { memberIds: ["anna", "ben"], displayNames: new Map([["ben", "Ben"]]) };

    expect(toMealPlanItemRecord(familyRow, audience)).toMatchObject({
      everyone: false,
      assignees: [{ userId: "ben", displayName: "Ben", servings: 0.5 }],
      assigneeUserIds: ["ben"],
    });
  });

  it("is for every current member when a family item has no assignees", () => {
    const familyRow: MealPlanItemRow = {
      ...row,
      userId: null,
      familyId: "4b2c3d4e-5f6a-4b7c-9d8e-0f1a2b3c4d5e",
    };

    expect(
      toMealPlanItemRecord(familyRow, { memberIds: ["anna"], displayNames: new Map() }),
    ).toMatchObject({ everyone: true, assignees: [], assigneeUserIds: ["anna"] });
  });
});
