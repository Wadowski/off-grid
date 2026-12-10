// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { NOTE_EXCERPT_MAX_LENGTH, NOTE_TODO_PREVIEW_LIMIT } from "./constants.js";
import { isValidNoteRecord } from "./is-valid-note-record.js";
import { noteRecordFieldsSchema } from "./note-record-fields-schema.js";
import { noteTodoItemSchema } from "./note-todo-item-schema.js";

export const noteListItemSchema = z
  .strictObject({
    ...noteRecordFieldsSchema,
    excerpt: z.string().max(NOTE_EXCERPT_MAX_LENGTH),
    shared: z.boolean(),
    openTodoItems: z.array(noteTodoItemSchema).max(NOTE_TODO_PREVIEW_LIMIT),
  })
  .refine(isValidNoteRecord, "The note has one owner and open to-dos do not exceed the total.");
