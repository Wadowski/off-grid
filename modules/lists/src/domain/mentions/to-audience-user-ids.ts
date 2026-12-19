// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toAudienceUserIds = (
  ownerOrMemberIds: readonly string[],
  shareUserIds: readonly string[],
  authorUserId: string,
): string[] =>
  [...new Set([...ownerOrMemberIds, ...shareUserIds])].filter((userId) => userId !== authorUserId);
