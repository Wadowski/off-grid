// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { noteIdSchema } from "./note-id-schema.js";
import { noteShareRemovalReasonSchema } from "./note-share-removal-reason-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const noteShareRemovedPayloadSchema = z
  .strictObject({
    noteId: noteIdSchema,
    ...fileOwnerFieldsSchema,
    sharedWithUserId: userIdSchema,
    removedByUserId: userIdSchema.nullable(),
    reason: noteShareRemovalReasonSchema,
  })
  .refine(
    (payload) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  )
  .refine(
    (payload) => (payload.reason === "sharer-left") === (payload.removedByUserId === null),
    "removedByUserId is null only when the reason is sharer-left.",
  );
