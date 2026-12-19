// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { listIdSchema } from "./list-id-schema.js";
import { listShareAccessSchema } from "./list-share-access-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const listShareAddedPayloadSchema = z
  .strictObject({
    listId: listIdSchema,
    ...fileOwnerFieldsSchema,
    sharedWithUserId: userIdSchema,
    sharedByUserId: userIdSchema,
    accessType: listShareAccessSchema,
  })
  .refine(
    (payload) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  );
