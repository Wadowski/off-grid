// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withNotesMentionsContext, type ModuleTransaction } from "@offgrid/db";
import { findActiveDisplayNames } from "../../infrastructure/mentions/find-active-display-names.js";
import type { MentionCandidate } from "@offgrid/mentions";
import type { NoteRecord } from "../../types.js";
import { readAudienceUserIds } from "./read-audience-user-ids.js";

export const readMentionAudience = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  authorUserId: string,
): Promise<MentionCandidate[]> => {
  await withNotesMentionsContext(tx);
  const audienceUserIds = await readAudienceUserIds(tx, note);
  const others = audienceUserIds.filter((userId) => userId !== authorUserId);
  if (others.length === 0) {
    return [];
  }
  return findActiveDisplayNames(tx, others);
};
