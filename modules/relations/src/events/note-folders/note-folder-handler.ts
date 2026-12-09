// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteFolderCreatedV1, noteFolderRemovedV1, noteFolderUpdatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { setOwnerContext } from "../../infrastructure/linkable-entities/set-owner-context.js";
import { requireOwner } from "../require-owner.js";
import { applyNoteFolderRemoval } from "./apply-note-folder-removal.js";
import { applyNoteFolderUpsert } from "./apply-note-folder-upsert.js";
import { deletedAtOfNoteFolderEvent } from "./deleted-at-of-note-folder-event.js";

export const noteFolderHandler = (
  db: ModuleDatabase,
  event:
    | EventOf<typeof noteFolderCreatedV1>
    | EventOf<typeof noteFolderUpdatedV1>
    | EventOf<typeof noteFolderRemovedV1>,
): Promise<void> =>
  db.$transaction(async (tx) => {
    const owner = requireOwner(event);
    await setOwnerContext(tx, owner);
    if (event.type === noteFolderRemovedV1.name) {
      return applyNoteFolderRemoval(tx, {
        entityType: "note",
        containerId: event.payload.folderId,
        deletedAt: new Date(event.occurredAt),
        sourceVersion: event.sourceVersion,
      });
    }
    return applyNoteFolderUpsert(tx, {
      entityType: "note",
      containerId: event.payload.folderId,
      owner,
      parentId: event.payload.parentFolderId,
      deletedAt: deletedAtOfNoteFolderEvent(event),
      sourceVersion: event.sourceVersion,
    });
  });
