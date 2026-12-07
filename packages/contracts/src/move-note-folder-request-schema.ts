// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteFolderIdSchema } from "./note-folder-id-schema.js";
import { noteScopeSchema } from "./note-scope-schema.js";

export const moveNoteFolderRequestSchema = z.strictObject({
  scope: noteScopeSchema.optional(),
  parentId: noteFolderIdSchema.nullable(),
});
