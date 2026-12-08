// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_SORT_COLUMN } from "../../constants.js";
import type { NoteSortDirection, NoteSortKey } from "../../types.js";

export const toListOrderBy = (sort: NoteSortKey, direction: NoteSortDirection) => [
  { pinned: "desc" as const },
  { [NOTE_SORT_COLUMN[sort]]: direction },
  { noteId: direction },
];
