// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListFamilyMember, ListItemAssigneeOption, ListItemShare } from "./types.js";

export const toAssigneeOptions = (
  members: readonly ListFamilyMember[],
  shares: readonly ListItemShare[],
): ListItemAssigneeOption[] => {
  const labels = new Map<string, string>(
    shares.map((share) => [share.sharedWithUserId, share.sharedWithDisplayName]),
  );
  for (const member of members) {
    if (member.displayName !== null) {
      labels.set(member.userId, member.displayName);
    }
  }
  return [...labels].map(([value, label]) => ({ value, label }));
};
