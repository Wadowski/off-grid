// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { escapeLikePattern } from "@offgrid/db";
import type { ModuleTransaction } from "@offgrid/db";
import type { SuggestionSourceRow } from "../../types.js";

export const findSuggestionSourceRows = (
  tx: ModuleTransaction,
  listIds: readonly string[],
  normalizedQuery: string,
): Promise<SuggestionSourceRow[]> =>
  tx.listsItem.findMany({
    where: {
      listId: { in: [...listIds] },
      deletedAt: null,
      normalizedText: { contains: escapeLikePattern(normalizedQuery) },
    },
    select: { text: true, normalizedText: true, updatedAt: true },
  });
