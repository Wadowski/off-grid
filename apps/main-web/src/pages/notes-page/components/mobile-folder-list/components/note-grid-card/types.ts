// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem, NoteOwner } from "../../../../../../notes/types.js";

export type NoteGridCardProps = {
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly note: NoteListItem;
};
