// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findCachedNutritionOfVersions } from "../../infrastructure/nutrition/find-cached-nutrition-of-versions.js";
import type { VersionToRead, WithNutrition } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { computeVersionNutrition } from "./compute-version-nutrition.js";

export const readNutritionOfVersions = async <Item>(
  db: ModuleDatabase,
  actorUserId: string,
  items: readonly Item[],
  versionOf: (item: Item) => VersionToRead,
): Promise<WithNutrition<Item>[]> => {
  const nutritionByVersion = new Map(
    await findCachedNutritionOfVersions(db, [
      ...new Set(items.map((item) => versionOf(item).mealVersionId)),
    ]),
  );
  const records: WithNutrition<Item>[] = [];
  for (const item of items) {
    const { mealVersionId, servings } = versionOf(item);
    const nutrition =
      nutritionByVersion.get(mealVersionId) ??
      (await runAsActor(db, actorUserId, (tx) =>
        computeVersionNutrition(tx, mealVersionId, servings),
      ));
    nutritionByVersion.set(mealVersionId, nutrition);
    records.push({ ...item, nutrition });
  }
  return records;
};
