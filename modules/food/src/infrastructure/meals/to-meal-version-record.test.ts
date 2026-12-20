// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { MealVersionRow } from "../../types.js";
import { toMealVersionRecord } from "./to-meal-version-record.js";

const fileId = "7c2e5a90-52c4-4f0e-8a3b-1d9e4b7f2a02";

const buildRow = (overrides: Partial<MealVersionRow> = {}): MealVersionRow => ({
  id: "version-id",
  mealId: "meal-id",
  versionNumber: 1,
  title: "Porridge",
  description: null,
  servings: 2,
  prepMinutes: null,
  cookMinutes: null,
  difficulty: null,
  coverFileId: null,
  createdAt: new Date("2026-12-20T10:00:00.000Z"),
  ingredients: [],
  steps: [],
  images: [],
  translations: [],
  ...overrides,
});

describe("toMealVersionRecord", () => {
  it("returns steps in sort order with their lead time and label", () => {
    const record = toMealVersionRecord(
      buildRow({
        steps: [
          {
            sortOrder: 1,
            instruction: "Prepare the marinade",
            durationMinutes: 15,
            prepLeadTimeMinutes: 720,
            prepLabel: "Marinate salmon",
          },
          {
            sortOrder: 0,
            instruction: "Stir",
            durationMinutes: null,
            prepLeadTimeMinutes: null,
            prepLabel: null,
          },
        ],
      }),
    );

    expect(record.steps).toEqual([
      { instruction: "Stir", durationMinutes: null, prepLeadTimeMinutes: null, prepLabel: null },
      {
        instruction: "Prepare the marinade",
        durationMinutes: 15,
        prepLeadTimeMinutes: 720,
        prepLabel: "Marinate salmon",
      },
    ]);
  });

  it("returns images in sort order", () => {
    const record = toMealVersionRecord(
      buildRow({
        images: [
          { sortOrder: 1, fileId, caption: "Toppings" },
          { sortOrder: 0, fileId: "first", caption: null },
        ],
      }),
    );

    expect(record.images).toEqual([
      { fileId: "first", caption: null },
      { fileId, caption: "Toppings" },
    ]);
  });

  it("returns empty lists for a version without steps and images", () => {
    const record = toMealVersionRecord(buildRow());

    expect(record.steps).toEqual([]);
    expect(record.images).toEqual([]);
  });
});
