// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findMentionCandidates, selectNewMentions, type MentionCandidate } from "@offgrid/mentions";
import type { MentionChanges } from "../../types.js";

export const resolveMentionChanges = (
  text: string,
  audience: readonly MentionCandidate[],
  storedUserIds: readonly string[],
  limit: number,
): MentionChanges => {
  const mentionedUserIds = findMentionCandidates(text, audience).slice(0, limit);
  return {
    removedUserIds: selectNewMentions(storedUserIds, mentionedUserIds),
    addedUserIds: selectNewMentions(mentionedUserIds, storedUserIds),
  };
};
