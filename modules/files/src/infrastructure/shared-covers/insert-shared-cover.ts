// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SharedCoverInsert } from "../../types.js";

export const insertSharedCover = async (
  tx: ModuleTransaction,
  input: SharedCoverInsert,
): Promise<void> => {
  await tx.filesSharedCover.createMany({ data: [input], skipDuplicates: true });
};
