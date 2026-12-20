// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientFormValues } from "../../food/types.js";

export const isFormDirty = (
  current: IngredientFormValues,
  initial: IngredientFormValues,
): boolean => JSON.stringify(current) !== JSON.stringify(initial);
