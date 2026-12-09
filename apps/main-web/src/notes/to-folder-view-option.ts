// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListOptions } from "./types.js";
import { SMART_VIEW_ALL, SMART_VIEW_ARCHIVED, SMART_VIEW_PINNED } from "./constants.js";

export const toFolderViewOption = (
  folder: string,
): Partial<NoteListOptions> => {
  if (folder === SMART_VIEW_PINNED) {
    return { pinned: "true" };
  }
  if (folder === SMART_VIEW_ARCHIVED) {
    return { archived: "true" };
  }
  if (folder === SMART_VIEW_ALL) {
    return {};
  }
  return { folderId: folder };
};
