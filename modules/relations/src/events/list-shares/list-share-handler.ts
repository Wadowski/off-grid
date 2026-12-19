// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listShareAddedV1, listShareRemovedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { listEndpointOf } from "../../infrastructure/link-kinds/list/list-endpoint-of.js";
import { setOwnerContext } from "../../infrastructure/linkable-entities/set-owner-context.js";
import { applyLinkableGrantAdded } from "../apply-linkable-grant-added.js";
import { applyLinkableGrantRemoved } from "../apply-linkable-grant-removed.js";
import { requireOwner } from "../require-owner.js";

export const listShareHandler = (
  db: ModuleDatabase,
  event: EventOf<typeof listShareAddedV1> | EventOf<typeof listShareRemovedV1>,
): Promise<void> =>
  db.$transaction(async (tx) => {
    const owner = requireOwner(event);
    await setOwnerContext(tx, owner);
    if (event.type === listShareRemovedV1.name) {
      return applyLinkableGrantRemoved(tx, {
        endpoint: listEndpointOf(event.payload.listId),
        granteeUserId: event.payload.sharedWithUserId,
        sourceVersion: event.sourceVersion,
      });
    }
    return applyLinkableGrantAdded(tx, {
      endpoint: listEndpointOf(event.payload.listId),
      owner,
      granteeUserId: event.payload.sharedWithUserId,
      accessType: event.payload.accessType,
      sourceVersion: event.sourceVersion,
    });
  });
