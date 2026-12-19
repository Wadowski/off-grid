// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { normalizeListItemText } from "@offgrid/contracts";
import { publishListItemUpdated } from "../events/publish-list-item.js";
import { findListItemStatus } from "../infrastructure/items/find-list-item-status.js";
import { updateListItemFields } from "../infrastructure/items/update-list-item-fields.js";
import { findListItemRow } from "../infrastructure/items/find-list-item-row.js";
import { toListItemRecord } from "../infrastructure/items/to-list-item-record.js";
import type { ListItemOutcome, ListItemRecord, ListRow, ListItemRow } from "../types.js";
import { VersionConflictError } from "./errors/version-conflict-error.js";
import { isAssigneeAllowed } from "./is-assignee-allowed.js";
import { syncItemTextMentions } from "./mentions/sync-item-text-mentions.js";
import { readMentionsOfItem } from "./mentions/read-mentions-of-item.js";

export interface ListItemChangeRequest {
  readonly expectedVersion: number;
  readonly text?: string;
  readonly status?: string;
  readonly assigneeUserId?: string | null;
}

export const applyListItemChanges = async (
  tx: ModuleTransaction,
  actorUserId: string,
  loaded: { readonly item: ListItemRow; readonly list: ListRow },
  request: ListItemChangeRequest,
): Promise<ListItemOutcome<ListItemRecord>> => {
  const { item, list } = loaded;
  if (request.status !== undefined) {
    const status = await findListItemStatus(tx, list.listType, request.status);
    if (status === null) {
      return { outcome: "invalid", reason: "status" };
    }
  }
  if (request.assigneeUserId !== undefined && request.assigneeUserId !== null) {
    if (!(await isAssigneeAllowed(tx, list, request.assigneeUserId))) {
      return { outcome: "invalid", reason: "assignee" };
    }
  }

  const changed = await updateListItemFields(
    tx,
    item.itemId,
    request.expectedVersion,
    actorUserId,
    {
      text: request.text,
      normalizedText: request.text === undefined ? undefined : normalizeListItemText(request.text),
      status: request.status,
      assigneeUserId: request.assigneeUserId,
    },
  );
  if (changed === 0) {
    throw new VersionConflictError(item.version);
  }

  const row = await findListItemRow(tx, item.itemId);
  if (row === null) {
    return { outcome: "not-found" };
  }
  if (request.text !== undefined) {
    await syncItemTextMentions(tx, actorUserId, list, row, request.text);
  }
  const status = await findListItemStatus(tx, list.listType, row.status);
  const record = toListItemRecord(
    row,
    status?.isDone === true,
    await readMentionsOfItem(tx, row.itemId),
  );
  await publishListItemUpdated(tx, record);
  return { outcome: "found", value: record };
};
