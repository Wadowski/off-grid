// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteCreatedV1, noteRemovedV1, noteUpdatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { setOwnerContext } from "../../infrastructure/linkable-entities/set-owner-context.js";
import { requireOwner } from "../require-owner.js";
import { applyLinkableEntityRemoval } from "../apply-linkable-entity-removal.js";
import { applyLinkableEntityUpsert } from "../apply-linkable-entity-upsert.js";
import { noteEndpointOf } from "../../infrastructure/link-kinds/note/note-endpoint-of.js";
import { deletedAtOfNoteEvent } from "./deleted-at-of-note-event.js";

export const noteProjectionHandler = (
  db: ModuleDatabase,
  event:
    EventOf<typeof noteCreatedV1> | EventOf<typeof noteUpdatedV1> | EventOf<typeof noteRemovedV1>,
): Promise<void> =>
  db.$transaction(async (tx) => {
    const owner = requireOwner(event);
    await setOwnerContext(tx, owner);
    if (event.type === noteRemovedV1.name) {
      return applyLinkableEntityRemoval(tx, {
        endpoint: noteEndpointOf(event.payload.noteId),
        deletedAt: new Date(event.occurredAt),
        sourceVersion: event.sourceVersion,
      });
    }
    return applyLinkableEntityUpsert(tx, {
      endpoint: noteEndpointOf(event.payload.noteId),
      owner,
      containerId: event.payload.folderId,
      title: event.payload.title,
      deletedAt: deletedAtOfNoteEvent(event),
      linksGovernedByEnd: true,
      sourceVersion: event.sourceVersion,
    });
  });
