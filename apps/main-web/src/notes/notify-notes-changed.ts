// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { notesChangedListeners } from "./notes-changed-listeners.js";

export const notifyNotesChanged = (): void => {
  for (const listener of notesChangedListeners) {
    listener();
  }
};
