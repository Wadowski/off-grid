// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorStore } from "../types.js";

export const clearSaveTimer = (store: NoteEditorStore): void => {
  if (store.timer.current !== null) {
    window.clearTimeout(store.timer.current);
    store.timer.current = null;
  }
};
