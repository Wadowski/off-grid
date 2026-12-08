// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const selectNewMentions = (
  parsedUserIds: readonly string[],
  storedUserIds: readonly string[],
): string[] => {
  const stored = new Set(storedUserIds);
  return parsedUserIds.filter((userId) => !stored.has(userId));
};
