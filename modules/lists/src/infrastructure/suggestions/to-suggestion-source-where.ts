// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SuggestionVisibility } from "../../types.js";

export const toSuggestionSourceWhere = (
  listType: string,
  currentListId: string,
  visibility: SuggestionVisibility,
) => ({
  deletedAt: null,
  listType,
  listId: { not: currentListId },
  OR: [
    { familyId: null, userId: visibility.userId },
    { familyId: { in: [...visibility.familyIds] } },
    { listId: { in: [...visibility.sharedListIds] } },
  ],
});
