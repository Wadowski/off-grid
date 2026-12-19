// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findListAccesses } from "../../linkable-entities/find-list-accesses.js";
import type { ActingContext, EndAccess, ResolvedLinkEnd } from "../../../types.js";

export const resolveListEnds = async (
  tx: ModuleTransaction,
  acting: ActingContext,
  entityIds: readonly string[],
): Promise<ResolvedLinkEnd[]> => {
  const accesses = await findListAccesses(tx, entityIds, acting);
  return accesses.map((list) => ({
    entityType: "list",
    entityId: list.listId,
    title: list.title,
    access: listAccessToEndAccess(list.access),
    listable: true,
    details: {},
  }));
};

const listAccessToEndAccess = (access: "owner" | "edit" | "view"): EndAccess =>
  access === "view" ? "read" : "write";
