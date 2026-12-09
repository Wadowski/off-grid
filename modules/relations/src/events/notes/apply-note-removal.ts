// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableEntityOutOfOrderError } from "../../application/errors/linkable-entity-out-of-order-error.js";
import { deleteCrossEntityLinksOf } from "../../infrastructure/cross-entity-links/delete-cross-entity-links-of.js";
import { findStoredLinkableEntity } from "../../infrastructure/linkable-entities/find-stored-linkable-entity.js";
import { markLinkableEntityDeleted } from "../../infrastructure/linkable-entities/mark-linkable-entity-deleted.js";
import { deleteLinkableGrantsOf } from "../../infrastructure/linkable-grants/delete-linkable-grants-of.js";
import type { LinkableEntityDeletion } from "../../types.js";

export const applyNoteRemoval = async (
  tx: ModuleTransaction,
  deletion: LinkableEntityDeletion,
): Promise<void> => {
  const stored = await findStoredLinkableEntity(tx, deletion.endpoint);
  if (stored === null) {
    return;
  }
  const decision = classifySourceVersion(stored.sourceVersion, deletion.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableEntityOutOfOrderError();
  }
  await markLinkableEntityDeleted(tx, deletion);
  await deleteLinkableGrantsOf(tx, deletion.endpoint);
  await deleteCrossEntityLinksOf(tx, deletion.endpoint);
};
