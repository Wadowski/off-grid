// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorStore } from "../types.js";

export const runScheduledSave = (store: NoteEditorStore, save: () => Promise<void>): void => {
  store.timer.current = null;
  void save();
};
