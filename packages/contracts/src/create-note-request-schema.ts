// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteColorSchema } from "./note-color-schema.js";
import { noteContentSchema } from "./note-content-schema.js";
import { noteFolderIdSchema } from "./note-folder-id-schema.js";
import { noteScopeSchema } from "./note-scope-schema.js";
import { noteTitleSchema } from "./note-title-schema.js";

export const createNoteRequestSchema = z.strictObject({
  scope: noteScopeSchema,
  folderId: noteFolderIdSchema.nullable().default(null),
  title: noteTitleSchema.default(""),
  content: noteContentSchema.default(""),
  color: noteColorSchema.nullable().default(null),
});
