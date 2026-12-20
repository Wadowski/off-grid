// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type NutritionUnit = "g" | "ml" | "piece";

export interface NutritionIngredientNutrient {
  readonly code: string;
  readonly amount: number;
}

export interface NutritionIngredientLine {
  readonly quantity: number;
  readonly unit: NutritionUnit;
  readonly nutrients: readonly NutritionIngredientNutrient[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
}

export interface ComputedNutrient {
  readonly code: string;
  readonly amountPerServing: number;
  readonly partial: boolean;
}

export interface ComputedMealVersionNutrition {
  readonly nutrients: readonly ComputedNutrient[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
}

// Nutrient amounts are stored per 100 g or per 100 ml, and per piece for count ingredients.
const basisOf = (unit: NutritionUnit): number => (unit === "piece" ? 1 : 100);

const amountOfLine = (line: NutritionIngredientLine, amount: number): number =>
  (amount * line.quantity) / basisOf(line.unit);

const sortedUnique = (codes: readonly string[]): readonly string[] => [...new Set(codes)].sort();

const commonDietTypes = (lines: readonly NutritionIngredientLine[]): readonly string[] => {
  const [first, ...rest] = lines;
  if (first === undefined) {
    return [];
  }
  return sortedUnique(
    first.dietTypeCodes.filter((code) => rest.every((line) => line.dietTypeCodes.includes(code))),
  );
};

export const computeMealVersionNutrition = (
  servings: number,
  lines: readonly NutritionIngredientLine[],
): ComputedMealVersionNutrition => {
  const nutrientCodes = sortedUnique(
    lines.flatMap((line) => line.nutrients.map((nutrient) => nutrient.code)),
  );
  const nutrients = nutrientCodes.map((code) => {
    let total = 0;
    let partial = false;
    for (const line of lines) {
      const nutrient = line.nutrients.find((candidate) => candidate.code === code);
      if (nutrient === undefined) {
        partial = true;
      } else {
        total += amountOfLine(line, nutrient.amount);
      }
    }
    return { code, amountPerServing: total / servings, partial };
  });
  return {
    nutrients,
    allergenCodes: sortedUnique(lines.flatMap((line) => [...line.allergenCodes])),
    dietTypeCodes: commonDietTypes(lines),
  };
};
