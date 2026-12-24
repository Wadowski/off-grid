// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { MobileDetailTab } from "../../types.js";

export type MobileItemViewToggleProps = {
  readonly listType: ListType;
  readonly tab: MobileDetailTab;
  readonly openCount: number;
  readonly doneCount: number;
  readonly linkCount: number | null;
  readonly onChange: (tab: MobileDetailTab) => void;
};
