// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { NOTE_EXCERPT_MAX_LENGTH } from "./constants.js";
import { isValidNoteRecord } from "./is-valid-note-record.js";
import { noteRecordFieldsSchema } from "./note-record-fields-schema.js";

export const noteListItemSchema = z
  .strictObject({
    ...noteRecordFieldsSchema,
    excerpt: z.string().max(NOTE_EXCERPT_MAX_LENGTH),
    shared: z.boolean(),
  })
  .refine(
    isValidNoteRecord,
    "The note has one owner, open checklist items do not exceed the total, and an end date needs the to-do flag.",
  );
