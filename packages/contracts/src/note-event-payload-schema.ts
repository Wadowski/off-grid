// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { noteFolderIdSchema } from "./note-folder-id-schema.js";
import { noteIdSchema } from "./note-id-schema.js";
import { noteTitleSchema } from "./note-title-schema.js";

export const noteEventPayloadShape = {
  noteId: noteIdSchema,
  ...fileOwnerFieldsSchema,
  folderId: noteFolderIdSchema.nullable(),
  title: noteTitleSchema,
  version: z.number().int().min(1),
};

export const noteEventPayloadSchema = z
  .strictObject(noteEventPayloadShape)
  .refine(
    (payload) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  );
