// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem } from "../../../../../../notes/types.js";

export type TrashNoteRowProps = {
  readonly note: NoteListItem;
  readonly busy: boolean;
  readonly onRestore: () => void;
  readonly onPurge: () => void;
};
