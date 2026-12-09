// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { LinkableEntityOutOfOrderError } from "../../application/errors/linkable-entity-out-of-order-error.js";
import { findStoredLinkableGrant } from "../../infrastructure/linkable-grants/find-stored-linkable-grant.js";
import { markLinkableGrantRemoved } from "../../infrastructure/linkable-grants/mark-linkable-grant-removed.js";
import type { LinkableGrantRemoval } from "../../types.js";

export const applyNoteShareRemoved = async (
  tx: ModuleTransaction,
  removal: LinkableGrantRemoval,
): Promise<void> => {
  const stored = await findStoredLinkableGrant(tx, removal.endpoint, removal.granteeUserId);
  if (stored === null || removal.sourceVersion < stored.sourceVersion) {
    return;
  }
  if (removal.sourceVersion > stored.sourceVersion) {
    throw new LinkableEntityOutOfOrderError();
  }
  if (stored.isRemoved) {
    return;
  }
  await markLinkableGrantRemoved(tx, removal);
};
