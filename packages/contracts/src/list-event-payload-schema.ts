// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { listIdSchema } from "./list-id-schema.js";
import { listTitleSchema } from "./list-title-schema.js";
import { listTypeSchema } from "./list-type-schema.js";
import { timestampSchema } from "./timestamp-schema.js";

const listEventOwnerRefine = (payload: {
  ownerUserId: string | null;
  ownerFamilyId: string | null;
}) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId);
const ownerMessage = "Exactly one of ownerUserId and ownerFamilyId must be set.";

export const listCreatedPayloadSchema = z
  .strictObject({
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    title: listTitleSchema,
    listType: listTypeSchema,
    version: z.number().int().min(1),
  })
  .refine(listEventOwnerRefine, ownerMessage);

export const listUpdatedPayloadSchema = z
  .strictObject({
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    title: listTitleSchema,
    listType: listTypeSchema,
    archived: z.boolean(),
    deletedAt: timestampSchema.nullable(),
    version: z.number().int().min(1),
  })
  .refine(listEventOwnerRefine, ownerMessage);

export const listRemovedPayloadSchema = z
  .strictObject({
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    version: z.number().int().min(1),
  })
  .refine(listEventOwnerRefine, ownerMessage);
