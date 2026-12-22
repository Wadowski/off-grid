// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { MealPlanItemRecord } from "../../types.js";
import { pickMealPlanItemTitle } from "./pick-meal-plan-item-title.js";

const itemWith = (translations: MealPlanItemRecord["translations"]): MealPlanItemRecord => ({
  id: "3b8b6a52-3d6f-4c9e-9a4e-1f0c2d4b5a61",
  planId: "9c1f2e3d-4a5b-4c6d-8e7f-0a1b2c3d4e5f",
  planDate: "2026-03-01",
  foodType: "breakfast",
  startTime: "08:00",
  durationMinutes: 30,
  servings: 2,
  notes: null,
  status: "planned",
  mealId: "1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b",
  mealVersionId: "2e3d4c5b-6a79-4889-9bac-1d2e3f4a5b6c",
  versionNumber: 1,
  latestVersionNumber: 1,
  baseTitle: "Porridge",
  translations,
  version: 1,
  createdAt: new Date("2026-03-01T00:00:00.000Z"),
  updatedAt: new Date("2026-03-01T00:00:00.000Z"),
});

describe("pickMealPlanItemTitle", () => {
  it("uses the translation for the requested locale", () => {
    const item = itemWith([{ locale: "pl", title: "Owsianka" }]);
    expect(pickMealPlanItemTitle(item, "pl")).toBe("Owsianka");
  });

  it("falls back to the version's own title when the locale has no translation", () => {
    const item = itemWith([{ locale: "pl", title: "Owsianka" }]);
    expect(pickMealPlanItemTitle(item, "en")).toBe("Porridge");
  });
});
