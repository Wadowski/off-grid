// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PlanScopeFilterProps } from "../plan-scope-filter/types.js";

export type PlannerHeaderProps = {
  readonly addAllowed: boolean;
  readonly scopeFilter: PlanScopeFilterProps | undefined;
  readonly wide: boolean;
  readonly from: string;
  readonly to: string;
  readonly date: string;
  readonly onStep: (days: number) => void;
  readonly onToday: () => void;
  readonly onAdd: () => void;
};
