// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toListsView } from "./to-lists-view.js";
import type { ListCounts } from "./types.js";

export const toViewListCount = (counts: ListCounts, view: string): number => {
  const parsed = toListsView(view);
  if (parsed?.kind === "general" || parsed?.kind === "shopping" || parsed?.kind === "personal") {
    return counts[parsed.kind];
  }
  if (parsed?.kind === "family") {
    return counts.families.find((family) => family.familyId === parsed.id)?.count ?? 0;
  }
  return counts.all;
};
