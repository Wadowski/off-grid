// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListListQuery } from "../../types.js";

export const toListWhere = (query: ListListQuery) => ({
  deletedAt: null,
  archived: query.archived,
  ...(query.listType === undefined ? {} : { listType: query.listType }),
  ...(query.scope === undefined
    ? {}
    : { familyId: query.scope === "personal" ? null : { not: null } }),
});
