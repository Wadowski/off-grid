// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { sortMentionCandidates, type MentionCandidate } from "@offgrid/mentions";
import { findListRow } from "../../infrastructure/lists/find-list-row.js";
import type { ListOutcome, ListsActor } from "../../types.js";
import { loadListAccess } from "../access/load-list-access.js";
import { runAsActor } from "../run-as-actor.js";
import { readListMentionAudience } from "./read-list-mention-audience.js";

export const listListMentionables = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
): Promise<ListOutcome<MentionCandidate[]>> =>
  runAsActor(db, actor, async (tx): Promise<ListOutcome<MentionCandidate[]>> => {
    const list = await findListRow(tx, listId);
    if (list === null || list.deletedAt !== null) {
      return { outcome: "not-found" };
    }
    const access = await loadListAccess(tx, list, actor.userId);
    if (access === null) {
      return { outcome: "not-found" };
    }
    if (access === "view") {
      return { outcome: "forbidden" };
    }
    const audience = await readListMentionAudience(tx, list, actor.userId);
    return { outcome: "found", value: sortMentionCandidates(audience) };
  });
