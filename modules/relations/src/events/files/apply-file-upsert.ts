// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableFileOutOfOrderError } from "../../application/errors/linkable-file-out-of-order-error.js";
import { findStoredLinkableFile } from "../../infrastructure/linkable-files/find-stored-linkable-file.js";
import { upsertLinkableFile } from "../../infrastructure/linkable-files/upsert-linkable-file.js";
import type { LinkableFileUpsert } from "../../types.js";

export const applyFileUpsert = async (
  tx: ModuleTransaction,
  change: LinkableFileUpsert,
): Promise<void> => {
  const stored = await findStoredLinkableFile(tx, change.fileId);
  const decision = classifySourceVersion(stored?.sourceVersion ?? null, change.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableFileOutOfOrderError();
  }
  await upsertLinkableFile(tx, change);
};
