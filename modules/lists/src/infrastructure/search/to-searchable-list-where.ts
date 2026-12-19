// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListVisibility } from "../../types.js";

export const toSearchableListWhere = (
  visibility: ListVisibility,
  sharedListIds: readonly string[],
) => ({
  deletedAt: null,
  archived: false,
  OR: [
    { familyId: null, userId: visibility.userId },
    { familyId: { in: [...visibility.familyIds] } },
    { listId: { in: [...sharedListIds] } },
  ],
});
