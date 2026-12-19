// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { CodedNameRow } from "../types.js";

export const findFoodAllergens = async (db: ModuleDatabase): Promise<readonly CodedNameRow[]> =>
  db.foodAllergen.findMany({
    orderBy: { sortOrder: "asc" },
    include: { translations: true },
  });
