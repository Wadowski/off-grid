// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteEditorData, NoteEditorStore } from "../types.js";

export const commitEditorData = (store: NoteEditorStore, next: NoteEditorData): void => {
  store.data.current = next;
  store.setData(next);
};
