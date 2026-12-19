// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { hasUnknownReferenceCodes } from "../../infrastructure/ingredients/has-unknown-reference-codes.js";
import type { IngredientReferenceCodes } from "../../types.js";
import { UnknownReferenceError } from "../errors/unknown-reference-error.js";

export const validateIngredientReferences = async (
  tx: ModuleTransaction,
  references: IngredientReferenceCodes,
): Promise<void> => {
  if (await hasUnknownReferenceCodes(tx, references)) {
    throw new UnknownReferenceError();
  }
};
