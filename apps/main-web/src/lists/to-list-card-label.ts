// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../types.js";
import type { ListSummary } from "./types.js";

export const toListCardLabel = (
  item: ListSummary,
  families: readonly FamilySummary[],
): string | null => {
  if (item.ownerFamilyId === null) {
    return null;
  }
  return families.find((family) => family.id === item.ownerFamilyId)?.name ?? "";
};
