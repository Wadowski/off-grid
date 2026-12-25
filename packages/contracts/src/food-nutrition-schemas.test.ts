// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  foodMemberNutritionQuerySchema,
  foodMemberNutritionSchema,
} from "./food-nutrition-schemas.js";

const MEMBER = "5a0c2f3e-7d1b-4c8a-9e2f-3b4c5d6e7f80";

const empty = {
  member: MEMBER,
  days: [{ date: "2026-03-02", nutrients: [], meals: [] }],
  totals: [],
  daysWithMeals: 0,
  mealCount: 0,
  partialMeals: [],
  allergenCodes: [],
  dietTypes: [],
};

describe("foodMemberNutritionQuerySchema", () => {
  it("accepts a member and a range of 62 days and refuses 63", () => {
    const query = { member: MEMBER, from: "2026-01-01" };

    expect(foodMemberNutritionQuerySchema.safeParse({ ...query, to: "2026-03-03" }).success).toBe(
      true,
    );
    expect(foodMemberNutritionQuerySchema.safeParse({ ...query, to: "2026-03-04" }).success).toBe(
      false,
    );
  });

  it("needs a member and refuses unknown values", () => {
    const range = { from: "2026-03-02", to: "2026-03-02" };

    expect(foodMemberNutritionQuerySchema.safeParse(range).success).toBe(false);
    expect(
      foodMemberNutritionQuerySchema.safeParse({ ...range, member: MEMBER, scope: "all" }).success,
    ).toBe(false);
  });

  it("refuses a range that ends before it starts", () => {
    expect(
      foodMemberNutritionQuerySchema.safeParse({
        member: MEMBER,
        from: "2026-03-02",
        to: "2026-03-01",
      }).success,
    ).toBe(false);
  });
});

describe("foodMemberNutritionSchema", () => {
  it("accepts a period without meals", () => {
    expect(foodMemberNutritionSchema.safeParse(empty).success).toBe(true);
  });

  it("refuses a negative amount", () => {
    const totals = [{ code: "energy", amount: -1, partial: false }];

    expect(foodMemberNutritionSchema.safeParse({ ...empty, totals }).success).toBe(false);
  });
});
