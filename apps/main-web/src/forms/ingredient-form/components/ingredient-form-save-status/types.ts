// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientErrorTextId } from "../../../../food/types.js";
import type { IngredientFormStatus } from "../../types.js";

export type IngredientFormSaveStatusProps = {
  readonly status: IngredientFormStatus;
  readonly errorTextId?: IngredientErrorTextId;
};
