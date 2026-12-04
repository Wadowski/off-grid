// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileCreatedV1, fileRemovedV1, fileUpdatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { setOwnerContext } from "../../infrastructure/linkable-entities/set-owner-context.js";
import { requireOwner } from "../require-owner.js";
import { applyFileRemoval } from "./apply-file-removal.js";
import { applyFileUpsert } from "./apply-file-upsert.js";

export const fileProjectionHandler = (
  db: ModuleDatabase,
  event:
    EventOf<typeof fileCreatedV1> | EventOf<typeof fileUpdatedV1> | EventOf<typeof fileRemovedV1>,
): Promise<void> =>
  db.$transaction(async (tx) => {
    const owner = requireOwner(event);
    await setOwnerContext(tx, owner);
    if (event.type === fileRemovedV1.name) {
      return applyFileRemoval(tx, {
        fileId: event.payload.fileId,
        deletedAt: new Date(event.occurredAt),
        sourceVersion: event.sourceVersion,
      });
    }
    return applyFileUpsert(tx, {
      fileId: event.payload.fileId,
      owner,
      driveId: event.payload.driveId,
      parentId: event.payload.parentId,
      isFolder: event.payload.isFolder,
      name: event.payload.name,
      deletedAt: event.payload.deletedAt === null ? null : new Date(event.payload.deletedAt),
      sourceVersion: event.sourceVersion,
    });
  });
