// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableEntityOutOfOrderError } from "../../application/errors/linkable-entity-out-of-order-error.js";
import { findStoredLinkableContainer } from "../../infrastructure/linkable-containers/find-stored-linkable-container.js";
import { upsertLinkableContainer } from "../../infrastructure/linkable-containers/upsert-linkable-container.js";
import type { LinkableContainerState } from "../../types.js";

export const applyNoteFolderUpsert = async (
  tx: ModuleTransaction,
  change: LinkableContainerState,
): Promise<void> => {
  const stored = await findStoredLinkableContainer(tx, change.entityType, change.containerId);
  const decision = classifySourceVersion(stored?.sourceVersion ?? null, change.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableEntityOutOfOrderError();
  }
  await upsertLinkableContainer(tx, change);
};
