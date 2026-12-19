// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { listIdSchema } from "./list-id-schema.js";
import { listShareRemovalReasonSchema } from "./list-share-removal-reason-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const listShareRemovedPayloadSchema = z
  .strictObject({
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    sharedWithUserId: userIdSchema,
    removedByUserId: userIdSchema.nullable(),
    reason: listShareRemovalReasonSchema,
  })
  .refine(
    (payload) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  )
  .refine(
    (payload) => (payload.reason === "sharer-left") === (payload.removedByUserId === null),
    "removedByUserId is null only when the reason is sharer-left.",
  );
