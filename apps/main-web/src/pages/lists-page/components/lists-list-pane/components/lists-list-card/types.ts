// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListSummary } from "../../../../../../lists/types.js";

export type ListsListCardProps = {
  readonly item: ListSummary;
  readonly label: string | null;
  readonly to: string;
  readonly selected: boolean;
};
