// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListCounts, ListListQuery, ListVisibility } from "../../types.js";
import { countListRows } from "./count-list-rows.js";
import { toListWhere } from "./to-list-where.js";

const BASE_QUERY: ListListQuery = {
  limit: 1,
  sort: "updated",
  direction: "desc",
  archived: false,
  trashed: false,
};

export const countListGroups = async (
  tx: ModuleTransaction,
  visibility: ListVisibility,
): Promise<ListCounts> => {
  const all = await countListRows(tx, BASE_QUERY, visibility);
  const personal = await countListRows(tx, { ...BASE_QUERY, scope: "personal" }, visibility);
  const trash = await countListRows(tx, { ...BASE_QUERY, trashed: true }, visibility);
  const typeGroups = await tx.listsList.groupBy({
    by: ["listType"],
    where: toListWhere(BASE_QUERY, visibility),
    _count: { _all: true },
  });
  const familyGroups = await tx.listsList.groupBy({
    by: ["familyId"],
    where: toListWhere({ ...BASE_QUERY, scope: "family" }, visibility),
    _count: { _all: true },
  });
  const countOfType = (listType: string): number =>
    typeGroups.find((group) => group.listType === listType)?._count._all ?? 0;
  return {
    all,
    general: countOfType("general"),
    shopping: countOfType("shopping"),
    personal,
    families: familyGroups.flatMap((group) =>
      group.familyId === null ? [] : [{ familyId: group.familyId, count: group._count._all }],
    ),
    trash,
  };
};
