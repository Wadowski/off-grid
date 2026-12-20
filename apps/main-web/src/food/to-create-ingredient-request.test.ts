// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toCreateIngredientRequest } from "./to-create-ingredient-request.js";
import type { FoodNutrient, IngredientFormValues } from "./types.js";

const NUTRIENTS: FoodNutrient[] = [
  { code: "energy", group: "macro", unit: "kcal", name: "Energy" },
  { code: "fat", group: "macro", unit: "g", name: "Fat" },
  { code: "sodium", group: "micro", unit: "mg", name: "Sodium" },
];

const values = (overrides: Partial<IngredientFormValues>): IngredientFormValues => ({
  name: "  Butter ",
  categoryCode: "dairy",
  unitChoice: "weight",
  nutrients: {},
  allergenCodes: ["milk"],
  dietTypeCodes: [],
  ...overrides,
});

describe("toCreateIngredientRequest", () => {
  it("trims the name and stores the unit the choice maps to", () => {
    const request = toCreateIngredientRequest(values({ unitChoice: "volume" }), NUTRIENTS);

    expect(request.name).toBe("Butter");
    expect(request.unit).toBe("ml");
    expect(request.allergenCodes).toEqual(["milk"]);
  });

  it("leaves out nutrients that were left empty and sends zero as zero", () => {
    const request = toCreateIngredientRequest(
      values({
        nutrients: {
          fat: { amount: "0", displayUnit: "g" },
          sodium: { amount: "", displayUnit: "mg" },
        },
      }),
      NUTRIENTS,
    );

    expect(request.nutrients).toEqual([{ code: "fat", amount: 0 }]);
  });

  it("converts a nutrient entered in a display unit into the nutrient's unit", () => {
    const request = toCreateIngredientRequest(
      values({ nutrients: { sodium: { amount: "1", displayUnit: "g" } } }),
      NUTRIENTS,
    );

    expect(request.nutrients).toEqual([{ code: "sodium", amount: 1000 }]);
  });

  it("sends energy as entered", () => {
    const request = toCreateIngredientRequest(
      values({ nutrients: { energy: { amount: "280", displayUnit: "kcal" } } }),
      NUTRIENTS,
    );

    expect(request.nutrients).toEqual([{ code: "energy", amount: 280 }]);
  });
});
