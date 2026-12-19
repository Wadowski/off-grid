// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { IngredientRow } from "../../types.js";
import { toIngredientRecord } from "./to-ingredient-record.js";

const row = (overrides: Partial<IngredientRow> = {}): IngredientRow => ({
  id: "0b9d4f6e-2f0e-4d62-8d0a-0c2f6a1f3a11",
  name: "Oats",
  nameKey: "oats",
  categoryCode: "grains",
  unit: "g",
  createdBy: "6f1f0c2a-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
  archivedAt: null,
  createdAt: new Date("2026-12-25T10:00:00.000Z"),
  updatedAt: new Date("2026-12-25T10:00:00.000Z"),
  version: 1,
  nutrients: [],
  allergens: [],
  dietTypes: [],
  translations: [],
  ...overrides,
});

describe("toIngredientRecord", () => {
  it("keeps a nutrient that was not stored absent", () => {
    expect(toIngredientRecord(row()).nutrients).toEqual([]);
  });

  it("keeps a stored zero as zero", () => {
    const record = toIngredientRecord(
      row({ nutrients: [{ nutrientCode: "fat", amount: { toNumber: () => 0 } }] }),
    );

    expect(record.nutrients).toEqual([{ code: "fat", amount: 0 }]);
  });

  it("sorts the sets by code", () => {
    const record = toIngredientRecord(
      row({
        nutrients: [
          { nutrientCode: "protein", amount: { toNumber: () => 13.5 } },
          { nutrientCode: "fat", amount: { toNumber: () => 7 } },
        ],
        allergens: [{ allergenCode: "oats" }, { allergenCode: "gluten" }],
        dietTypes: [{ dietTypeCode: "vegan" }, { dietTypeCode: "vegetarian" }],
      }),
    );

    expect(record.nutrients.map((nutrient) => nutrient.code)).toEqual(["fat", "protein"]);
    expect(record.allergenCodes).toEqual(["gluten", "oats"]);
    expect(record.dietTypeCodes).toEqual(["vegan", "vegetarian"]);
  });

  it("maps translations by locale and drops unknown locales", () => {
    const record = toIngredientRecord(
      row({
        translations: [
          { locale: "pl", name: "Płatki owsiane" },
          { locale: "de", name: "Hafer" },
        ],
      }),
    );

    expect(record.translations).toEqual({ pl: "Płatki owsiane" });
  });

  it("refuses a unit that is not stored", () => {
    expect(() => toIngredientRecord(row({ unit: "cup" }))).toThrow();
  });
});
