// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { FoodUnitRecord } from "../types.js";

export const findFoodUnits = async (db: ModuleDatabase): Promise<readonly FoodUnitRecord[]> => {
  const records = await db.foodUnit.findMany({ orderBy: { code: "asc" } });
  return records.map((record) => ({
    code: record.code as FoodUnitRecord["code"],
    kind: record.kind as FoodUnitRecord["kind"],
  }));
};
