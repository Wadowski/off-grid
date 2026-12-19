// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAddedV1, noteShareRemovedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { setOwnerContext } from "../../infrastructure/linkable-entities/set-owner-context.js";
import { requireOwner } from "../require-owner.js";
import { noteEndpointOf } from "../../infrastructure/link-kinds/note/note-endpoint-of.js";
import { applyLinkableGrantAdded } from "../apply-linkable-grant-added.js";
import { applyLinkableGrantRemoved } from "../apply-linkable-grant-removed.js";

export const noteShareHandler = (
  db: ModuleDatabase,
  event: EventOf<typeof noteShareAddedV1> | EventOf<typeof noteShareRemovedV1>,
): Promise<void> =>
  db.$transaction(async (tx) => {
    const owner = requireOwner(event);
    await setOwnerContext(tx, owner);
    if (event.type === noteShareRemovedV1.name) {
      return applyLinkableGrantRemoved(tx, {
        endpoint: noteEndpointOf(event.payload.noteId),
        granteeUserId: event.payload.sharedWithUserId,
        sourceVersion: event.sourceVersion,
      });
    }
    return applyLinkableGrantAdded(tx, {
      endpoint: noteEndpointOf(event.payload.noteId),
      owner,
      granteeUserId: event.payload.sharedWithUserId,
      accessType: event.payload.accessType,
      sourceVersion: event.sourceVersion,
    });
  });
