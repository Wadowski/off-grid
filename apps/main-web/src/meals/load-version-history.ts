// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { VersionHistoryEntry } from "@offgrid/ui";
import { getMealVersion } from "../food/food-api.js";
import { toVersionDateLabel } from "./to-version-date-label.js";

export const loadVersionHistory = async (
  mealId: string,
  currentVersionNumber: number,
  language: string,
): Promise<readonly VersionHistoryEntry[]> => {
  const numbers = Array.from({ length: currentVersionNumber }, (_, index) => index + 1);
  const versions = await Promise.all(numbers.map((number) => getMealVersion(mealId, number)));
  return versions
    .map((version) => ({
      id: `${version.mealId}-${version.versionNumber}`,
      number: version.versionNumber,
      publishedAtLabel: toVersionDateLabel(version.createdAt, language),
      isCurrent: version.versionNumber === currentVersionNumber,
    }))
    .reverse();
};
