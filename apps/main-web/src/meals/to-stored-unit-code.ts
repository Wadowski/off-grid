// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { StoredIngredientUnit } from "./types.js";

export const toStoredUnitCode = (unit: string): StoredIngredientUnit =>
  unit === "piece" || unit === "ml" ? unit : "g";
