// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { countLabel } from "./count-label.js";
import type { SearchCountLabel, SearchGroup, SearchTab } from "./types.js";

export const countsByTab = (
  groups: readonly SearchGroup[],
): Partial<Record<SearchTab, SearchCountLabel>> =>
  Object.fromEntries(groups.map((group) => [group.sourceId, countLabel(group)]));
