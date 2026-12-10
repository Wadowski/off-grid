// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toFolderName } from "../to-folder-name.js";
import { toFolderTitleTextId } from "../to-folder-title-text-id.js";
import type { BreadcrumbLabel, NoteFolder } from "../types.js";

export const toBreadcrumb = (
  folder: string,
  folders: readonly NoteFolder[],
): BreadcrumbLabel | null => {
  const textId = toFolderTitleTextId(folder);
  if (textId !== null) {
    return { kind: "smartView", textId };
  }
  const name = toFolderName(folder, folders);
  return name === null ? null : { kind: "folder", name };
};
