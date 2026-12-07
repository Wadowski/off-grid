// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { nameSchema } from "./name-schema.js";
import { noteFolderIdSchema } from "./note-folder-id-schema.js";
import { noteScopeSchema } from "./note-scope-schema.js";

export const createNoteFolderRequestSchema = z.strictObject({
  scope: noteScopeSchema,
  parentId: noteFolderIdSchema.nullable().default(null),
  name: nameSchema,
});
