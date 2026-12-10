// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSelection, SharedNotesGroup } from "../../../../../../notes/types.js";

export type SharerGroupProps = {
  readonly group: SharedNotesGroup;
  readonly index: number;
  readonly selection: NoteSelection;
};
