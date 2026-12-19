// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listIdSchema } from "./list-id-schema.js";
import { listItemIdSchema } from "./list-item-id-schema.js";
import { userIdSchema } from "./user-id-schema.js";
import { displayNameSchema } from "./display-name-schema.js";

export const listMentionAddedPayloadSchema = z.strictObject({
  listId: listIdSchema,
  itemId: listItemIdSchema.nullable(),
  mentionedUserId: userIdSchema,
  mentionedByUserId: userIdSchema,
  mentionedByDisplayName: displayNameSchema,
});
