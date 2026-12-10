// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SEARCH_FAILED_TEXT_IDS } from "./constants.js";
import type { LiveAnnouncement, SearchGroup } from "./types.js";

export const liveAnnouncement = (
  groups: readonly SearchGroup[],
  isPending: boolean,
  hasQuery: boolean,
): LiveAnnouncement | null => {
  if (!hasQuery || isPending) {
    return null;
  }
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  if (total > 0) {
    return { textId: "shell.search.resultsFound", count: total };
  }
  const failed = groups.find((group) => group.status === "error");
  if (failed !== undefined) {
    return { textId: SEARCH_FAILED_TEXT_IDS[failed.sourceId] };
  }
  if (groups.some((group) => group.status === "loading")) {
    return null;
  }
  return { textId: "shell.search.noResults" };
};
