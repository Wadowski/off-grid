// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { FileRecord } from "../../types.js";
import { isReachableFile } from "./is-reachable-file.js";

export const keepReachableFiles = async (
  tx: ModuleTransaction,
  files: readonly FileRecord[],
): Promise<FileRecord[]> => {
  const reachable: FileRecord[] = [];
  for (const file of files) {
    if (await isReachableFile(tx, file)) {
      reachable.push(file);
    }
  }
  return reachable;
};
