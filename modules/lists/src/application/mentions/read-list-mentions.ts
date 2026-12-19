// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MentionCandidate } from "@offgrid/mentions";
import { groupMentionsByOwner } from "../../domain/mentions/group-mentions-by-owner.js";
import { findActiveDisplayNames } from "../../infrastructure/mentions/find-active-display-names.js";
import { findListMentionRows } from "../../infrastructure/mentions/find-list-mention-rows.js";

export const readListMentions = async (
  tx: ModuleTransaction,
  listIds: readonly string[],
): Promise<Map<string, MentionCandidate[]>> => {
  const rows = await findListMentionRows(tx, listIds);
  const activeNames = await findActiveDisplayNames(
    tx,
    rows.map((row) => row.mentionedUserId),
  );
  return groupMentionsByOwner(rows, activeNames);
};
