// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const foodMealVersionNutritionSchema = z.strictObject({
  nutrients: z.array(
    z.strictObject({
      code: z.string(),
      amountPerServing: z.number().finite(),
      partial: z.boolean(),
    }),
  ),
  allergenCodes: z.array(z.string()),
  dietTypeCodes: z.array(z.string()),
});
