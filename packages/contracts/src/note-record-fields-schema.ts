// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { noteAccessSchema } from "./note-access-schema.js";
import { noteColorSchema } from "./note-color-schema.js";
import { noteFolderIdSchema } from "./note-folder-id-schema.js";
import { noteIdSchema } from "./note-id-schema.js";
import { noteTagSchema } from "./note-tag-schema.js";
import { noteTodoDueOnSchema } from "./note-todo-due-on-schema.js";
import { noteTitleSchema } from "./note-title-schema.js";
import { timestampSchema } from "./timestamp-schema.js";

export const noteRecordFieldsSchema = {
  id: noteIdSchema,
  ...fileOwnerFieldsSchema,
  folderId: noteFolderIdSchema.nullable(),
  title: noteTitleSchema,
  color: noteColorSchema.nullable(),
  pinned: z.boolean(),
  archived: z.boolean(),
  todo: z.boolean(),
  todoDueOn: noteTodoDueOnSchema.nullable(),
  deletedAt: timestampSchema.nullable(),
  version: z.number().int().min(1),
  tags: z.array(noteTagSchema),
  openTodoCount: z.number().int().min(0),
  totalTodoCount: z.number().int().min(0),
  access: noteAccessSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
};
