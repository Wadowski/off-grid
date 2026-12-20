// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sortMentionCandidates, type MentionCandidate } from "@offgrid/mentions";

export const groupMentionsByOwner = (
  rows: readonly { readonly ownerId: string; readonly mentionedUserId: string }[],
  activeNames: readonly MentionCandidate[],
): Map<string, MentionCandidate[]> => {
  const namesByUserId = new Map(activeNames.map((name) => [name.userId, name]));
  const grouped = new Map<string, MentionCandidate[]>();
  for (const row of rows) {
    const name = namesByUserId.get(row.mentionedUserId);
    if (name !== undefined) {
      grouped.set(row.ownerId, [...(grouped.get(row.ownerId) ?? []), name]);
    }
  }
  return new Map([...grouped].map(([ownerId, names]) => [ownerId, sortMentionCandidates(names)]));
};
