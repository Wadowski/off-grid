// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem, NoteOwner } from "../../../../../../notes/types.js";

export type PinnedSectionProps = {
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly notes: readonly NoteListItem[];
};
