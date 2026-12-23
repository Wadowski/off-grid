// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { escapeLikePattern, type ModuleDatabase } from "@offgrid/db";
import type { MealRow, MealSearchInput } from "../../types.js";
import { MEAL_INCLUDE } from "../../constants.js";

const titleMatches = (q: string) => {
  const contains = { contains: escapeLikePattern(q), mode: "insensitive" as const };
  return {
    currentVersion: {
      OR: [{ title: contains }, { translations: { some: { title: contains } } }],
    },
  };
};

const hasAnyType = (typeCodes: readonly string[]) => ({
  mealTypes: { some: { mealTypeCode: { in: [...typeCodes] } } },
});

const hasEveryDietType = (dietTypeCodes: readonly string[]) => ({
  AND: dietTypeCodes.map((dietTypeCode) => ({
    currentVersion: {
      ingredients: { every: { ingredient: { dietTypes: { some: { dietTypeCode } } } } },
    },
  })),
});

const hasNoAllergen = (allergenCodes: readonly string[]) => ({
  currentVersion: {
    ingredients: {
      none: {
        ingredient: { allergens: { some: { allergenCode: { in: [...allergenCodes] } } } },
      },
    },
  },
});

const preparedWithin = (maxPrepMinutes: number) => ({
  currentVersion: { prepMinutes: { lte: maxPrepMinutes } },
});

const afterCursor = (cursor: NonNullable<MealSearchInput["cursor"]>) => ({
  OR: [{ titleKey: { gt: cursor.nameKey } }, { titleKey: cursor.nameKey, id: { gt: cursor.id } }],
});

export const findFoodMeals = (db: ModuleDatabase, input: MealSearchInput): Promise<MealRow[]> =>
  db.foodMeal.findMany({
    where: {
      AND: [
        input.includeArchived ? {} : { archivedAt: null },
        input.q === undefined ? {} : titleMatches(input.q),
        input.typeCodes === undefined || input.typeCodes.length === 0
          ? {}
          : hasAnyType(input.typeCodes),
        input.dietTypeCodes === undefined ? {} : hasEveryDietType(input.dietTypeCodes),
        input.excludedAllergenCodes === undefined || input.excludedAllergenCodes.length === 0
          ? {}
          : hasNoAllergen(input.excludedAllergenCodes),
        input.maxPrepMinutes === undefined ? {} : preparedWithin(input.maxPrepMinutes),
        input.cursor === undefined ? {} : afterCursor(input.cursor),
      ],
    },
    orderBy: [{ titleKey: "asc" }, { id: "asc" }],
    take: input.limit + 1,
    include: MEAL_INCLUDE,
  });
