// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListDetail } from "../../../../lists/items/types.js";
import type { NewListDefaults } from "../../../../lists/types.js";
import type { FamilySummary } from "../../../../types.js";

export type CreateListDialogProps = {
  readonly defaults: NewListDefaults;
  readonly families: readonly FamilySummary[];
  readonly onCreated: (list: ListDetail) => void;
  readonly onClose: () => void;
};
