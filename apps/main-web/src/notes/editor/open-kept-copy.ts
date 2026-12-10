// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toNotesPath } from "../to-notes-path.js";
import type { NotesPathInput } from "../types.js";

export const openKeptCopy = async (
  keepMineAsCopy: (copyTitle: string) => Promise<string | null>,
  copyTitle: string,
  location: Omit<NotesPathInput, "noteId">,
  navigate: (path: string) => void,
): Promise<void> => {
  const copyId = await keepMineAsCopy(copyTitle);
  if (copyId !== null) {
    navigate(toNotesPath({ ...location, noteId: copyId }));
  }
};
