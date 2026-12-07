// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { noteFolderIdSchema } from "./note-folder-id-schema.js";

export const noteFolderEventPayloadShape = {
  folderId: noteFolderIdSchema,
  ...fileOwnerFieldsSchema,
  parentFolderId: noteFolderIdSchema.nullable(),
  version: z.number().int().min(1),
};
