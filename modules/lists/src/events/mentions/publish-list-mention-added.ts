// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listMentionAddedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { ListRow } from "../../types.js";

export const publishListMentionAdded = (
  tx: ModuleTransaction,
  list: ListRow,
  sourceVersion: number,
  mention: {
    readonly listId: string;
    readonly itemId: string | null;
    readonly mentionedUserId: string;
    readonly mentionedByUserId: string;
    readonly mentionedByDisplayName: string;
  },
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    listMentionAddedV1,
    {
      userId: list.userId,
      familyId: list.familyId,
      sourceVersion,
    },
    mention,
  );
