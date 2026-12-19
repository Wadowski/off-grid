// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListItemRow } from "../../types.js";

export interface InsertListItemValues {
  readonly itemId: string;
  readonly listId: string;
  readonly listType: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly text: string;
  readonly normalizedText: string;
  readonly status: string;
  readonly position: number;
  readonly actorUserId: string;
}

export const insertListItemRow = (
  tx: ModuleTransaction,
  values: InsertListItemValues,
): Promise<ListItemRow> =>
  tx.listsItem.create({
    data: {
      itemId: values.itemId,
      listId: values.listId,
      listType: values.listType,
      familyId: values.familyId,
      userId: values.userId,
      text: values.text,
      normalizedText: values.normalizedText,
      status: values.status,
      position: values.position,
      createdByUserId: values.actorUserId,
      updatedByUserId: values.actorUserId,
    },
  });
