// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type NutrientTableColumn = {
  readonly id: string;
  readonly label: ReactNode;
};

export type NutrientTableRow = {
  readonly id: string;
  readonly name: ReactNode;
  readonly values: readonly ReactNode[];
};

export type NutrientTableProps = {
  readonly nameLabel: ReactNode;
  readonly columns: readonly NutrientTableColumn[];
  readonly rows: readonly NutrientTableRow[];
  readonly testId?: string;
};
