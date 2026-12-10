// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorMode } from "../../../../../../notes/types.js";

export type ModeToggleProps = {
  readonly mode: NoteEditorMode;
  readonly onChange: (mode: NoteEditorMode) => void;
  readonly size?: "compact" | "touch";
};
