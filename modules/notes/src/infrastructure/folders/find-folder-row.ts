// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteFolderRow } from "../../types.js";

export const findFolderRow = (
  tx: ModuleTransaction,
  folderId: string,
): Promise<NoteFolderRow | null> => tx.notesFolder.findFirst({ where: { folderId } });
