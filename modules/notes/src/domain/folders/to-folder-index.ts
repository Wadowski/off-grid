// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRow } from "../../types.js";

export const toFolderIndex = (rows: readonly NoteFolderRow[]): ReadonlyMap<string, NoteFolderRow> =>
  new Map(rows.map((row) => [row.folderId, row] as const));
