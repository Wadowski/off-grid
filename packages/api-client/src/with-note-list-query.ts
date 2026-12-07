// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListOptions } from "./types.js";

export const withNoteListQuery = (path: string, options: NoteListOptions): string => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined) {
      continue;
    }
    for (const item of Array.isArray(value) ? value : [value]) {
      params.append(key, String(item));
    }
  }
  const query = params.toString();
  return query.length === 0 ? path : `${path}?${query}`;
};
