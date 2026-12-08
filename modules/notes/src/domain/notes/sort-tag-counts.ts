// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteTagCount } from "../../types.js";

export const sortTagCounts = (counts: readonly NoteTagCount[]): NoteTagCount[] =>
  [...counts].sort((left, right) => right.count - left.count || left.tag.localeCompare(right.tag));
