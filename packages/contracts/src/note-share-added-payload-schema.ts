// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { noteIdSchema } from "./note-id-schema.js";
import { noteShareAccessSchema } from "./note-share-access-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const noteShareAddedPayloadSchema = z
  .strictObject({
    noteId: noteIdSchema,
    ...fileOwnerFieldsSchema,
    sharedWithUserId: userIdSchema,
    sharedByUserId: userIdSchema,
    accessType: noteShareAccessSchema,
  })
  .refine(
    (payload) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  );
