// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientFormValues } from "./types.js";

export const EMPTY_INGREDIENT_FORM_VALUES: IngredientFormValues = {
  name: "",
  categoryCode: "",
  unitChoice: "weight",
  nutrients: {},
  allergenCodes: [],
  dietTypeCodes: [],
};
