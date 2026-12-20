// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { UnitChoice } from "./types.js";

export const unitChoiceOfStoredUnit = (storedUnit: string): UnitChoice => {
  if (storedUnit === "ml") {
    return "volume";
  }
  if (storedUnit === "piece") {
    return "piece";
  }
  return "weight";
};
