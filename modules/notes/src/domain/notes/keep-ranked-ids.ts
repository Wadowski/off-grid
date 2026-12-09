// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const keepRankedIds = (
  rankedIds: readonly string[],
  matchedIds: readonly string[],
): string[] => {
  const matched = new Set(matchedIds);
  return rankedIds.filter((noteId) => matched.has(noteId));
};
