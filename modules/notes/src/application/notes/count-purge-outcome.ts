// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ExpiredNotePurgeOutcome, NotesTrashPurgeCounts } from "../../types.js";

export const countPurgeOutcome = (
  counts: NotesTrashPurgeCounts,
  outcome: ExpiredNotePurgeOutcome,
): NotesTrashPurgeCounts => ({
  purgedCount: counts.purgedCount + (outcome === "purged" ? 1 : 0),
  skippedCount: counts.skippedCount + (outcome === "skipped" ? 1 : 0),
  failedCount: counts.failedCount + (outcome === "failed" ? 1 : 0),
});
