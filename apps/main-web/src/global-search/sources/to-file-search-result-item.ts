// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchRow, SearchResultItem } from "../types.js";
import { toFileResultItem } from "./to-file-result-item.js";
import { toFolderResultItem } from "./to-folder-result-item.js";

export const toFileSearchResultItem = ({ hit, driveName }: FileSearchRow): SearchResultItem =>
  hit.isFolder ? toFolderResultItem(hit, driveName) : toFileResultItem(hit, driveName);
