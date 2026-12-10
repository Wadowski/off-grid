// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchGroup, SearchTab } from "./types.js";

export const visibleGroupsForTab = (
  groups: readonly SearchGroup[],
  tab: SearchTab,
): readonly SearchGroup[] =>
  tab === "all" ? groups : groups.filter((group) => group.sourceId === tab);
