// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemCreatedV1, listItemRemovedV1, listItemUpdatedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { ListItemRecord } from "../types.js";

const ownerOf = (item: ListItemRecord) => ({
  userId: item.ownerUserId,
  familyId: item.ownerFamilyId,
  sourceVersion: item.version,
});

const ownedFields = (item: ListItemRecord) => ({
  itemId: item.id,
  listId: item.listId,
  ownerUserId: item.ownerUserId,
  ownerFamilyId: item.ownerFamilyId,
});

// Events carry no item text (ADR 0066 section 8).
export const publishListItemCreated = (
  tx: ModuleTransaction,
  item: ListItemRecord,
): Promise<number> =>
  publishOwnedEvent(rawSqlExecutor(tx), listItemCreatedV1, ownerOf(item), {
    ...ownedFields(item),
    listType: item.listType,
    status: item.status,
    assigneeUserId: item.assigneeUserId,
    version: item.version,
  });

export const publishListItemUpdated = (
  tx: ModuleTransaction,
  item: ListItemRecord,
): Promise<number> =>
  publishOwnedEvent(rawSqlExecutor(tx), listItemUpdatedV1, ownerOf(item), {
    ...ownedFields(item),
    listType: item.listType,
    status: item.status,
    assigneeUserId: item.assigneeUserId,
    deletedAt: item.deletedAt === null ? null : item.deletedAt.toISOString(),
    version: item.version,
  });

export const publishListItemRemoved = (
  tx: ModuleTransaction,
  item: ListItemRecord,
): Promise<number> =>
  publishOwnedEvent(rawSqlExecutor(tx), listItemRemovedV1, ownerOf(item), {
    ...ownedFields(item),
    version: item.version,
  });
