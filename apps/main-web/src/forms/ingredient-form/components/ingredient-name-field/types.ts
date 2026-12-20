// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientErrorTextId } from "../../../../food/types.js";

export type IngredientNameFieldProps = {
  readonly value: string;
  readonly error?: IngredientErrorTextId;
  readonly onChange: (value: string) => void;
};
