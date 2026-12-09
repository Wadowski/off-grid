// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  SMART_VIEW_ALL,
  SMART_VIEW_ARCHIVED,
  SMART_VIEW_PINNED,
  SMART_VIEW_TRASH,
} from "./constants.js";
import type { SmartViewTitleTextId } from "./types.js";

export const toFolderTitleTextId = (folder: string): SmartViewTitleTextId | null => {
  if (folder === SMART_VIEW_ALL) {
    return "notes.rail.allNotes";
  }
  if (folder === SMART_VIEW_PINNED) {
    return "notes.rail.pinned";
  }
  if (folder === SMART_VIEW_ARCHIVED) {
    return "notes.rail.archived";
  }
  if (folder === SMART_VIEW_TRASH) {
    return "notes.rail.trash";
  }
  return null;
};
