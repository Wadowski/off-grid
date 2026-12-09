// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SMART_VIEW_ARCHIVED, SMART_VIEW_PINNED } from "./constants.js";
import type { NoteListOptions } from "./types.js";

export const toFolderFilter = (folder: string): Partial<NoteListOptions> => {
  if (folder === SMART_VIEW_PINNED) {
    return { pinned: "true" };
  }
  if (folder === SMART_VIEW_ARCHIVED) {
    return { archived: "true" };
  }
  return folder === "all" ? {} : { folderId: folder };
};
