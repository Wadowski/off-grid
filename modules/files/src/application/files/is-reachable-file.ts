// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findAncestors } from "../../infrastructure/files/find-ancestors.js";
import type { FileRecord } from "../../types.js";

export const isReachableFile = async (tx: ModuleTransaction, file: FileRecord): Promise<boolean> =>
  (await findAncestors(tx, file)) !== null;
