// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { listIdSchema } from "./list-id-schema.js";
import { listItemIdSchema } from "./list-item-id-schema.js";
import { listItemStatusSchema } from "./list-item-status-schema.js";
import { listTypeSchema } from "./list-type-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { uuidSchema } from "./uuid-schema.js";

const itemEventOwnerMessage = "Exactly one of ownerUserId and ownerFamilyId must be set.";
const itemEventOwnerRefine = (payload: {
  ownerUserId: string | null;
  ownerFamilyId: string | null;
}) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId);

export const listItemCreatedPayloadSchema = z
  .strictObject({
    itemId: listItemIdSchema,
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    listType: listTypeSchema,
    status: listItemStatusSchema,
    assigneeUserId: uuidSchema.nullable(),
    version: z.number().int().min(1),
  })
  .refine(itemEventOwnerRefine, itemEventOwnerMessage);

export const listItemUpdatedPayloadSchema = z
  .strictObject({
    itemId: listItemIdSchema,
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    listType: listTypeSchema,
    status: listItemStatusSchema,
    assigneeUserId: uuidSchema.nullable(),
    deletedAt: timestampSchema.nullable(),
    version: z.number().int().min(1),
  })
  .refine(itemEventOwnerRefine, itemEventOwnerMessage);

export const listItemRemovedPayloadSchema = z
  .strictObject({
    itemId: listItemIdSchema,
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    version: z.number().int().min(1),
  })
  .refine(itemEventOwnerRefine, itemEventOwnerMessage);
