// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListListQuery, ListVisibility } from "../../types.js";

export const toScopeWhere = (query: ListListQuery, visibility: ListVisibility) => {
  const personal = { familyId: null, userId: visibility.userId };
  const family = { familyId: { in: [...visibility.familyIds] } };
  if (query.familyId !== undefined) {
    return visibility.familyIds.includes(query.familyId)
      ? { familyId: query.familyId }
      : { familyId: { in: [] } };
  }
  if (query.scope === "personal") {
    return personal;
  }
  if (query.scope === "family") {
    return family;
  }
  return { OR: [personal, family] };
};
