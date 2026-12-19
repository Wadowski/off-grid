// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { UnitChoice } from "../../../../food/types.js";

export type IngredientUnitFieldProps = {
  readonly value: UnitChoice;
  readonly locked: boolean;
  readonly onChange: (choice: UnitChoice) => void;
};
