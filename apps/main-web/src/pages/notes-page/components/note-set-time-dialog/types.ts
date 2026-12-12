// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteOwner } from "../../../../notes/types.js";

export type NoteSetTimeDialogProps = {
  readonly noteId: string;
  readonly noteTitle: string;
  readonly owner: NoteOwner;
  readonly onClose: () => void;
  readonly onDone: () => void;
};
