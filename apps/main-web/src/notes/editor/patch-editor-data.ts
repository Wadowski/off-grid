// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { commitEditorData } from "./commit-editor-data.js";
import type { NoteEditorData, NoteEditorStore } from "../types.js";

export const patchEditorData = (store: NoteEditorStore, changes: Partial<NoteEditorData>): void => {
  commitEditorData(store, { ...store.data.current, ...changes });
};
