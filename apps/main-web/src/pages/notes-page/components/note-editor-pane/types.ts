// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSelection } from "../../../../notes/types.js";

export type NoteEditorPaneProps = {
  readonly selection: NoteSelection;
  readonly phone?: boolean;
};
