// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../../../../types.js";
import type { ListsOutletContext, ListsSelection } from "../../../../lists/types.js";

export type ListsRailProps = {
  readonly families: readonly FamilySummary[];
  readonly rail: ListsOutletContext["rail"];
  readonly shared: ListsOutletContext["shared"];
  readonly selection: ListsSelection;
};
