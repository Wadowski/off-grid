// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteNavigationStateSchema } from "../note-navigation-state-schema.js";
import type { NoteEditorMode } from "../types.js";

export const toInitialEditorMode = (routerState: unknown): NoteEditorMode => {
  const parsed = noteNavigationStateSchema.safeParse(routerState);
  return parsed.success && parsed.data.openInEditMode ? "raw" : "preview";
};
