// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { foodIngredientIdSchema } from "./food-ingredient-schemas.js";
import { foodUnitCodeSchema } from "./food-unit-list-schema.js";
import { referenceCodeSchema } from "./food-reference-code-schema.js";
import { timestampSchema } from "./timestamp-schema.js";

const ingredientSnapshotFields = {
  ingredientId: foodIngredientIdSchema,
  name: z.string().min(1).max(100),
  categoryCode: referenceCodeSchema,
  unit: foodUnitCodeSchema,
  nutrients: z.array(
    z.strictObject({ code: referenceCodeSchema, amount: z.number().finite().min(0) }),
  ),
  allergenCodes: z.array(referenceCodeSchema),
  dietTypeCodes: z.array(referenceCodeSchema),
  archivedAt: timestampSchema.nullable(),
  version: z.number().int().min(1),
};

export const ingredientSnapshotPayloadSchema = z.strictObject(ingredientSnapshotFields);

export const ingredientArchivedPayloadSchema = z.strictObject({
  ingredientId: foodIngredientIdSchema,
  archivedAt: timestampSchema,
  version: z.number().int().min(1),
});
