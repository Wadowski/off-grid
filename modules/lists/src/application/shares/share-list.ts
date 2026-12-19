// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { canShareList } from "../../domain/shares/can-share-list.js";
import { isShareInsertRefused } from "../../infrastructure/shares/is-share-insert-refused.js";
import { findListRow } from "../../infrastructure/lists/find-list-row.js";
import type { ListShareAccess, ListsActor, ShareListOutcome } from "../../types.js";
import { loadListAccess } from "../access/load-list-access.js";
import { runAsActor } from "../run-as-actor.js";
import { findShareTarget } from "./find-share-target.js";
import { writeListShare } from "./write-list-share.js";

export const shareList = async (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
  input: { readonly sharedWithUserId: string; readonly accessType: ListShareAccess },
): Promise<ShareListOutcome> => {
  try {
    return await runAsActor(db, actor, async (tx): Promise<ShareListOutcome> => {
      const list = await findListRow(tx, listId);
      if (list === null || list.deletedAt !== null) {
        return { outcome: "not-found" };
      }
      const level = await loadListAccess(tx, list, actor.userId);
      if (level === null) {
        return { outcome: "not-found" };
      }
      if (!canShareList(level)) {
        return { outcome: "forbidden" };
      }
      const target = await findShareTarget(tx, list, actor, input.sharedWithUserId);
      if (target === null) {
        return { outcome: "target-refused" };
      }
      return writeListShare(tx, actor, list, target, input.accessType);
    });
  } catch (error) {
    if (isShareInsertRefused(error)) {
      return { outcome: "target-refused" };
    }
    throw error;
  }
};
