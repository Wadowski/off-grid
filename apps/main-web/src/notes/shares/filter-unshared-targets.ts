// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteShare, NoteShareTarget } from "./types.js";

export const filterUnsharedTargets = (
  targets: readonly NoteShareTarget[],
  shares: readonly NoteShare[],
): readonly NoteShareTarget[] => {
  const sharedUserIds = new Set(shares.map((share) => share.sharedWithUserId));
  return targets.filter((target) => !sharedUserIds.has(target.userId));
};
