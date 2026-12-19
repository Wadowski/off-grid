// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MentionCandidate } from "@offgrid/mentions";
import { groupMentionsByOwner } from "../../domain/mentions/group-mentions-by-owner.js";
import { findActiveDisplayNames } from "../../infrastructure/mentions/find-active-display-names.js";
import { findItemMentionRows } from "../../infrastructure/mentions/find-item-mention-rows.js";

export const readItemMentions = async (
  tx: ModuleTransaction,
  itemIds: readonly string[],
): Promise<Map<string, MentionCandidate[]>> => {
  const rows = await findItemMentionRows(tx, itemIds);
  const activeNames = await findActiveDisplayNames(
    tx,
    rows.map((row) => row.mentionedUserId),
  );
  return groupMentionsByOwner(rows, activeNames);
};
