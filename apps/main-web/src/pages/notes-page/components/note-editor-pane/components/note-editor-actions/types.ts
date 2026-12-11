// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteOwner, NoteRecord } from "../../../../../../notes/types.js";

export type NoteEditorActionsProps = {
  readonly note: NoteRecord;
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly onFlush: () => void;
  readonly onDone: () => void;
};
