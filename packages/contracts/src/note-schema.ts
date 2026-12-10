// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { isValidNoteRecord } from "./is-valid-note-record.js";
import { noteContentSchema } from "./note-content-schema.js";
import { noteRecordFieldsSchema } from "./note-record-fields-schema.js";

export const noteSchema = z
  .strictObject({
    ...noteRecordFieldsSchema,
    content: noteContentSchema,
  })
  .refine(
    isValidNoteRecord,
    "The note has one owner, open checklist items do not exceed the total, and an end date needs the to-do flag.",
  );
