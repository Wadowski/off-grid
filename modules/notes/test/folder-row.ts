// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRow } from "../src/types.js";

export const folderRow = (
  folderId: string,
  parentId: string | null,
  deletedAt: Date | null = null,
): NoteFolderRow => ({
  folderId,
  parentId,
  userId: "user-anna",
  familyId: null,
  name: folderId,
  version: 1,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z"),
  deletedAt,
});
