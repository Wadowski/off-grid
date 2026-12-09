// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findAncestors } from "../../infrastructure/files/find-ancestors.js";
import type { FileRecord, FileSearchHit } from "../../types.js";

export const readSearchHit = async (
  tx: ModuleTransaction,
  file: FileRecord,
): Promise<FileSearchHit | null> => {
  const ancestors = await findAncestors(tx, file);
  if (ancestors === null) {
    return null;
  }
  return { record: file, parentPath: ancestors.map((ancestor) => ancestor.name) };
};
