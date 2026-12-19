// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isOwnedBy } from "../../domain/is-owned-by.js";
import { resolveEndAccess } from "../../domain/resolve-end-access.js";
import type { ActingContext, ListAccessRecord } from "../../types.js";
import { findActiveLinkableGrants } from "../linkable-grants/find-active-linkable-grants.js";
import { findLinkableEntityRows } from "./find-linkable-entity-rows.js";

export const findListAccesses = async (
  tx: ModuleTransaction,
  listIds: readonly string[],
  acting: ActingContext,
): Promise<ListAccessRecord[]> => {
  if (listIds.length === 0) {
    return [];
  }
  const lists = await findLinkableEntityRows(tx, "list", listIds);
  const grants = await findActiveLinkableGrants(tx, "list", listIds, acting.userId);
  return lists.flatMap((list): ListAccessRecord[] => {
    const grant = grants.find((row) => row.entityId === list.entityId);
    const access = resolveEndAccess(isOwnedBy(list, acting), grant?.accessType ?? null);
    return access !== null && list.deletedAt === null
      ? [{ listId: list.entityId, title: list.title, access }]
      : [];
  });
};
