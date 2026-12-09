// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteOwner, NoteTagCount } from "../../../../../../notes/types.js";

export type TagPillsProps = {
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly tags: readonly NoteTagCount[];
  readonly selectedTags: readonly string[];
};
