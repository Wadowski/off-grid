// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSortOption } from "../../../../../../notes/types.js";

export type SortMenuProps = {
  readonly value: NoteSortOption;
  readonly onChange: (option: NoteSortOption) => void;
};
