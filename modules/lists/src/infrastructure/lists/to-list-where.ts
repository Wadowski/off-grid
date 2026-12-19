// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListListQuery, ListVisibility } from "../../types.js";
import { toScopeWhere } from "./to-scope-where.js";

const toLifecycleWhere = (query: ListListQuery) =>
  query.trashed ? { deletedAt: { not: null } } : { deletedAt: null, archived: query.archived };

const toTitleWhere = (query: ListListQuery) =>
  query.q === undefined ? {} : { title: { contains: query.q, mode: "insensitive" as const } };

export const toListWhere = (query: ListListQuery, visibility: ListVisibility) => ({
  ...toLifecycleWhere(query),
  ...toTitleWhere(query),
  ...(query.listType === undefined ? {} : { listType: query.listType }),
  ...toScopeWhere(query, visibility),
});
