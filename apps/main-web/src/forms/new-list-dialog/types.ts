// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreatedList, NewListDefaults } from "../../lists/create/types.js";
import type { FamilySummary } from "../../types.js";

export type NewListDialogProps = {
  readonly families: readonly FamilySummary[];
  readonly defaults: NewListDefaults;
  readonly narrow: boolean;
  readonly onCreated: (list: CreatedList) => void;
  readonly onClose: () => void;
};
