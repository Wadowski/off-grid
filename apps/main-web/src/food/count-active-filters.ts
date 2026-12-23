// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDiscoveryFilters } from "./types.js";

export const countActiveFilters = ({
  typeCodes,
  dietTypeCodes,
  allergenCodes,
  maxPrepMinutes,
}: MealDiscoveryFilters): number =>
  typeCodes.length +
  dietTypeCodes.length +
  allergenCodes.length +
  (maxPrepMinutes === undefined ? 0 : 1);
