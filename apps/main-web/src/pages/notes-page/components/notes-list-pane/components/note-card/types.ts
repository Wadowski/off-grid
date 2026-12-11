// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem, NoteOwner } from "../../../../../../notes/types.js";

export type NoteCardProps = {
  readonly item: NoteListItem;
  readonly label: string | null;
  readonly to: string;
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly selected: boolean;
};
