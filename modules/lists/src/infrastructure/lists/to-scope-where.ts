// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListListQuery, ListVisibility } from "../../types.js";

export const toScopeWhere = (query: ListListQuery, visibility: ListVisibility) => {
  const personal = { familyId: null, userId: visibility.userId };
  const family = { familyId: { in: [...visibility.familyIds] } };
  if (query.scope === "personal") {
    return personal;
  }
  if (query.scope === "family") {
    return family;
  }
  return { OR: [personal, family] };
};
