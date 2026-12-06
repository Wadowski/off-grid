// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { displayNameSchema } from "./display-name-schema.js";
import { NOTE_EXCERPT_MAX_LENGTH } from "./constants.js";
import { noteColorSchema } from "./note-color-schema.js";
import { noteIdSchema } from "./note-id-schema.js";
import { noteShareAccessSchema } from "./note-share-access-schema.js";
import { noteTitleSchema } from "./note-title-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { userIdSchema } from "./user-id-schema.js";

const sharedNoteItemSchema = z.strictObject({
  id: noteIdSchema,
  title: noteTitleSchema,
  excerpt: z.string().max(NOTE_EXCERPT_MAX_LENGTH),
  color: noteColorSchema.nullable(),
  accessType: noteShareAccessSchema,
  updatedAt: timestampSchema,
});

const sharedNotesGroupSchema = z.strictObject({
  sharedByUserId: userIdSchema,
  sharedByDisplayName: displayNameSchema,
  notes: z.array(sharedNoteItemSchema),
});

export const sharedNotesGroupListSchema = z.object({
  groups: z.array(sharedNotesGroupSchema),
});
