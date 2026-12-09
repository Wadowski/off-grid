// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { notesChangedListeners } from "./notes-changed-listeners.js";

export const subscribeNotesChanged = (listener: () => void): (() => void) => {
  notesChangedListeners.add(listener);
  return () => {
    notesChangedListeners.delete(listener);
  };
};
