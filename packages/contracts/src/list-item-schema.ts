// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { listIdSchema } from "./list-id-schema.js";
import { listItemIdSchema } from "./list-item-id-schema.js";
import { listItemStatusSchema } from "./list-item-status-schema.js";
import { listMentionSchema } from "./list-mention-schema.js";
import { listTypeSchema } from "./list-type-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { uuidSchema } from "./uuid-schema.js";
import { listItemTextSchema } from "./list-item-text-schema.js";

export const listItemSchema = z
  .strictObject({
    id: listItemIdSchema,
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    listType: listTypeSchema,
    text: listItemTextSchema,
    status: listItemStatusSchema,
    checked: z.boolean(),
    assigneeUserId: uuidSchema.nullable(),
    mentions: z.array(listMentionSchema),
    version: z.number().int().min(1),
    deletedAt: timestampSchema.nullable(),
    createdAt: timestampSchema,
    updatedAt: timestampSchema,
  })
  .refine(
    (item) => hasExactlyOneOwner(item.ownerUserId, item.ownerFamilyId),
    "A list item has exactly one owner: a user or a family.",
  );
