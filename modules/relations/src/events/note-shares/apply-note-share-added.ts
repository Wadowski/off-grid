// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { LinkableEntityOutOfOrderError } from "../../application/errors/linkable-entity-out-of-order-error.js";
import { findStoredLinkableGrant } from "../../infrastructure/linkable-grants/find-stored-linkable-grant.js";
import { upsertLinkableGrant } from "../../infrastructure/linkable-grants/upsert-linkable-grant.js";
import type { LinkableGrantState } from "../../types.js";

export const applyNoteShareAdded = async (
  tx: ModuleTransaction,
  change: LinkableGrantState,
): Promise<void> => {
  const stored = await findStoredLinkableGrant(tx, change.endpoint, change.granteeUserId);
  const decision = classifySourceVersion(stored?.sourceVersion ?? null, change.sourceVersion);
  if (decision === "duplicate" || decision === "stale") {
    return;
  }
  if (decision === "gap") {
    throw new LinkableEntityOutOfOrderError();
  }
  await upsertLinkableGrant(tx, change);
};
