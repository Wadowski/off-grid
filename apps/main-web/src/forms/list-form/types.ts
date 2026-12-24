// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreateListStatus, NewListDefaults, NewListInput } from "../../lists/create/types.js";
import type { FamilySummary } from "../../types.js";

export type ListFormProps = {
  readonly families: readonly FamilySummary[];
  readonly defaults: NewListDefaults;
  readonly status: CreateListStatus;
  readonly onSubmit: (input: NewListInput) => Promise<void>;
  readonly onCancel: () => void;
  readonly onDirtyChange: (dirty: boolean) => void;
};
