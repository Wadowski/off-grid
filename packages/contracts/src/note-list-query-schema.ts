// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteBooleanQuerySchema } from "./note-boolean-query-schema.js";
import { noteFolderIdSchema } from "./note-folder-id-schema.js";
import { noteScopeSchema } from "./note-scope-schema.js";
import { noteTagSchema } from "./note-tag-schema.js";

export const noteListSortSchema = z.enum(["updated", "created", "title", "due"]);

const noteListDirectionSchema = z.enum(["asc", "desc"]);

export const noteListQuerySchema = z.strictObject({
  cursor: z.string().min(1).max(512).optional(),
  q: z.string().trim().min(1).max(200).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  sort: noteListSortSchema.default("updated"),
  direction: noteListDirectionSchema.default("desc"),
  scope: noteScopeSchema.optional(),
  folderId: noteFolderIdSchema.optional(),
  tag: z.preprocess(
    (value) => (typeof value === "string" ? [value] : value),
    z.array(noteTagSchema).min(1).max(10).optional(),
  ),
  pinned: noteBooleanQuerySchema.optional(),
  archived: noteBooleanQuerySchema.default(false),
  hasOpenTodos: noteBooleanQuerySchema.optional(),
  todo: noteBooleanQuerySchema.optional(),
});
