// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { CurrentUserId } from "@offgrid/http";

export interface FoodRouteContext {
  readonly db: ModuleDatabase;
  readonly currentUserId: CurrentUserId;
}

export interface FoodUnitRecord {
  readonly code: "g" | "ml" | "piece";
  readonly kind: "mass" | "volume" | "count";
}
