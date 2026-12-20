// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealImage, MealVersionRow } from "../../types.js";

export const toMealImageRecord = (row: MealVersionRow["images"][number]): MealImage => ({
  fileId: row.fileId,
  caption: row.caption,
});
