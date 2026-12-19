// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListListQuery, ListVisibility } from "../../types.js";
import { toScopeWhere } from "./to-scope-where.js";

export const toListWhere = (query: ListListQuery, visibility: ListVisibility) => ({
  deletedAt: null,
  archived: query.archived,
  ...(query.listType === undefined ? {} : { listType: query.listType }),
  ...toScopeWhere(query, visibility),
});
