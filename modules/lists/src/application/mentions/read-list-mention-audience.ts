// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withListsMentionsContext, type ModuleTransaction } from "@offgrid/db";
import type { MentionCandidate } from "@offgrid/mentions";
import { findActiveDisplayNames } from "../../infrastructure/mentions/find-active-display-names.js";
import type { ListRow } from "../../types.js";
import { readAudienceUserIds } from "./read-audience-user-ids.js";

export const readListMentionAudience = async (
  tx: ModuleTransaction,
  list: ListRow,
  authorUserId: string,
): Promise<MentionCandidate[]> => {
  await withListsMentionsContext(tx);
  const audienceUserIds = await readAudienceUserIds(tx, list, authorUserId);
  if (audienceUserIds.length === 0) {
    return [];
  }
  return findActiveDisplayNames(tx, audienceUserIds);
};
