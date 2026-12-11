// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toNotesPath } from "../../notes/to-notes-path.js";
import type { SearchNavigation, SearchResultItem } from "../types.js";

export const openNoteResult = (item: SearchResultItem, navigation: SearchNavigation): void => {
  const { target } = item;
  if (target.kind === "note") {
    navigation.navigateTo(
      toNotesPath({ owner: target.owner, folder: target.folder, noteId: target.noteId }),
    );
  }
};
