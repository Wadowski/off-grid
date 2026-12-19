// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { escapeLikePattern, type ModuleDatabase } from "@offgrid/db";
import type { IngredientRow, IngredientSearchInput } from "../../types.js";

const nameMatches = (q: string) => {
  const contains = { contains: escapeLikePattern(q), mode: "insensitive" as const };
  return { OR: [{ name: contains }, { translations: { some: { name: contains } } }] };
};

const afterCursor = (cursor: NonNullable<IngredientSearchInput["cursor"]>) => ({
  OR: [{ nameKey: { gt: cursor.nameKey } }, { nameKey: cursor.nameKey, id: { gt: cursor.id } }],
});

export const findFoodIngredients = (
  db: ModuleDatabase,
  input: IngredientSearchInput,
): Promise<IngredientRow[]> =>
  db.foodIngredient.findMany({
    where: {
      AND: [
        input.includeArchived ? {} : { archivedAt: null },
        input.category === undefined ? {} : { categoryCode: input.category },
        input.allergen === undefined
          ? {}
          : { allergens: { some: { allergenCode: input.allergen } } },
        input.dietType === undefined
          ? {}
          : { dietTypes: { some: { dietTypeCode: input.dietType } } },
        input.q === undefined ? {} : nameMatches(input.q),
        input.cursor === undefined ? {} : afterCursor(input.cursor),
      ],
    },
    orderBy: [{ nameKey: "asc" }, { id: "asc" }],
    take: input.limit + 1,
    include: { nutrients: true, allergens: true, dietTypes: true, translations: true },
  });
