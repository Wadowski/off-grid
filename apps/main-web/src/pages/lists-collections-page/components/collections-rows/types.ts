// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../../../../types.js";
import type { ListCounts, ListsOutletContext } from "../../../../lists/types.js";

export type CollectionsRowsProps = {
  readonly counts: ListCounts;
  readonly families: readonly FamilySummary[];
  readonly shared: ListsOutletContext["shared"];
};
