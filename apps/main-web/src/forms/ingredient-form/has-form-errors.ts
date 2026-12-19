// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientFormErrors } from "./types.js";

export const hasFormErrors = (errors: IngredientFormErrors): boolean =>
  errors.name !== undefined ||
  errors.category !== undefined ||
  Object.keys(errors.nutrients).length > 0;
