// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListOptions } from "./types.js";

export const toSearchOption = (search: string): Partial<NoteListOptions> =>
  search.length === 0 ? {} : { q: search };
