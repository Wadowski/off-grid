// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { displayNameSchema } from "./display-name-schema.js";
import { noteIdSchema } from "./note-id-schema.js";
import { noteShareAccessSchema } from "./note-share-access-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const noteShareSchema = z.strictObject({
  noteId: noteIdSchema,
  sharedWithUserId: userIdSchema,
  sharedWithDisplayName: displayNameSchema,
  accessType: noteShareAccessSchema,
  sharedByUserId: userIdSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});
