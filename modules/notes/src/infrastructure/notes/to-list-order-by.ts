// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_SORT_COLUMN } from "../../constants.js";
import type { NoteSortDirection, NoteSortKey } from "../../types.js";

export const toListOrderBy = (sort: NoteSortKey, direction: NoteSortDirection) =>
  sort === "due"
    ? [
        { todoDueOn: { sort: direction, nulls: "last" as const } },
        { updatedAt: "desc" as const },
        { noteId: "desc" as const },
      ]
    : [{ pinned: "desc" as const }, { [NOTE_SORT_COLUMN[sort]]: direction }, { noteId: direction }];
