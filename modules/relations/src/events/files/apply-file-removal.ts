// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableFileOutOfOrderError } from "../../application/errors/linkable-file-out-of-order-error.js";
import { deleteCrossEntityLinksOf } from "../../infrastructure/cross-entity-links/delete-cross-entity-links-of.js";
import { findStoredLinkableFile } from "../../infrastructure/linkable-files/find-stored-linkable-file.js";
import { markLinkableFileRemoved } from "../../infrastructure/linkable-files/mark-linkable-file-removed.js";
import type { LinkableFileRemoval } from "../../types.js";

export const applyFileRemoval = async (
  tx: ModuleTransaction,
  removal: LinkableFileRemoval,
): Promise<void> => {
  const stored = await findStoredLinkableFile(tx, removal.fileId);
  if (stored === null) {
    return;
  }
  const decision = classifySourceVersion(stored.sourceVersion, removal.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableFileOutOfOrderError();
  }
  await markLinkableFileRemoved(tx, removal);
  await deleteCrossEntityLinksOf(tx, { entityType: "file", entityId: removal.fileId });
};
