// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { clearSaveTimer } from "./clear-save-timer.js";
import { runScheduledSave } from "./run-scheduled-save.js";
import type { NoteEditorStore } from "../types.js";

export const scheduleNoteSave = (
  store: NoteEditorStore,
  save: () => Promise<void>,
  delayMs: number,
): void => {
  clearSaveTimer(store);
  store.timer.current = window.setTimeout(() => runScheduledSave(store, save), delayMs);
};
