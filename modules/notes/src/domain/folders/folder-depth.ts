// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRow } from "../../types.js";
import { folderAncestorIds } from "./folder-ancestor-ids.js";

export const folderDepth = (
  folders: ReadonlyMap<string, NoteFolderRow>,
  folderId: string,
): number => folderAncestorIds(folders, folderId).length + 1;
