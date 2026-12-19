// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SuggestionVisibility } from "../../types.js";
import { toSuggestionSourceWhere } from "./to-suggestion-source-where.js";

export const findSuggestionSourceListIds = async (
  tx: ModuleTransaction,
  listType: string,
  currentListId: string,
  visibility: SuggestionVisibility,
): Promise<string[]> => {
  const rows = await tx.listsList.findMany({
    where: toSuggestionSourceWhere(listType, currentListId, visibility),
    select: { listId: true },
  });
  return rows.map((row) => row.listId);
};
