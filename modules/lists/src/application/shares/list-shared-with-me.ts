// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { groupSharedListsBySharer } from "../../domain/shares/group-shared-lists-by-sharer.js";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import { findLiveListsByIds } from "../../infrastructure/shares/find-live-lists-by-ids.js";
import { findListShareRowsForPerson } from "../../infrastructure/shares/find-list-share-rows-for-person.js";
import type { ListsActor, SharedListsGroup } from "../../types.js";
import { readListMentions } from "../mentions/read-list-mentions.js";
import { runAsActor } from "../run-as-actor.js";
import { toSharedListEntries } from "./to-shared-list-entries.js";

export const listSharedWithMe = (
  db: ModuleDatabase,
  actor: ListsActor,
): Promise<SharedListsGroup[]> =>
  runAsActor(db, actor, async (tx) => {
    const shares = await findListShareRowsForPerson(tx, actor.userId);
    const lists = await findLiveListsByIds(
      tx,
      shares.map((share) => share.listId),
    );
    const sharers = await findDirectoryEntries(
      tx,
      shares.map((share) => share.sharedByUserId),
    );
    const mentionsByListId = await readListMentions(
      tx,
      lists.map((list) => list.listId),
    );
    return groupSharedListsBySharer(
      toSharedListEntries(shares, lists, sharers, mentionsByListId),
    );
  });
