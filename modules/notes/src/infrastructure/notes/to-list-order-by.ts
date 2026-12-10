// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_SORT_COLUMN } from "../../constants.js";
import type { NoteSortDirection, NoteSortKey } from "../../types.js";

// The to-do order (sort=due) does not put pinned notes first: a pinned note with a later end
// date must not come before an overdue one (ADR 0062 section 3). Undated notes come last.
export const toListOrderBy = (sort: NoteSortKey, direction: NoteSortDirection) =>
  sort === "due"
    ? [
        { todoDueOn: { sort: direction, nulls: "last" as const } },
        { updatedAt: "desc" as const },
        { noteId: "desc" as const },
      ]
    : [
        { pinned: "desc" as const },
        { [NOTE_SORT_COLUMN[sort]]: direction },
        { noteId: direction },
      ];
