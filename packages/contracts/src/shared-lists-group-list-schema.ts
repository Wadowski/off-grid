// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { displayNameSchema } from "./display-name-schema.js";
import { listIdSchema } from "./list-id-schema.js";
import { listMentionSchema } from "./list-mention-schema.js";
import { listShareAccessSchema } from "./list-share-access-schema.js";
import { listTitleSchema } from "./list-title-schema.js";
import { listTypeSchema } from "./list-type-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { userIdSchema } from "./user-id-schema.js";

const sharedListItemSchema = z.strictObject({
  id: listIdSchema,
  title: listTitleSchema,
  mentions: z.array(listMentionSchema),
  listType: listTypeSchema,
  archived: z.boolean(),
  accessType: listShareAccessSchema,
  version: z.number().int().min(1),
  updatedAt: timestampSchema,
});

const sharedListsGroupSchema = z.strictObject({
  sharedByUserId: userIdSchema,
  sharedByDisplayName: displayNameSchema,
  lists: z.array(sharedListItemSchema),
});

export const sharedListsGroupListSchema = z.object({
  groups: z.array(sharedListsGroupSchema),
});
