// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { nameSchema } from "./name-schema.js";
import { noteFolderIdSchema } from "./note-folder-id-schema.js";
import { timestampSchema } from "./timestamp-schema.js";

export const noteFolderSchema = z
  .strictObject({
    id: noteFolderIdSchema,
    ...fileOwnerFieldsSchema,
    parentId: noteFolderIdSchema.nullable(),
    name: nameSchema,
    noteCount: z.number().int().min(0),
    createdAt: timestampSchema,
    updatedAt: timestampSchema,
    deletedAt: timestampSchema.nullable(),
  })
  .refine(
    (folder) => hasExactlyOneOwner(folder.ownerUserId, folder.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  );
