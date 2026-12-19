// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { displayNameSchema } from "./display-name-schema.js";
import { listIdSchema } from "./list-id-schema.js";
import { listShareAccessSchema } from "./list-share-access-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { userIdSchema } from "./user-id-schema.js";

export const listShareSchema = z.strictObject({
  listId: listIdSchema,
  sharedWithUserId: userIdSchema,
  sharedWithDisplayName: displayNameSchema,
  accessType: listShareAccessSchema,
  sharedByUserId: userIdSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});
