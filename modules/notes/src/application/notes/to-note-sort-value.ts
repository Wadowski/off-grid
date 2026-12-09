// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_SORT_COLUMN } from "../../constants.js";
import type { NoteRow, NoteSortKey } from "../../types.js";

export const toNoteSortValue = (row: NoteRow, sort: NoteSortKey): string => {
  const value = row[NOTE_SORT_COLUMN[sort]];
  return value instanceof Date ? value.toISOString() : value;
};
