// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listIdSchema } from "./list-id-schema.js";
import { listItemIdSchema } from "./list-item-id-schema.js";
import { listItemStatusSchema } from "./list-item-status-schema.js";
import { listTypeSchema } from "./list-type-schema.js";
import { listItemTextSchema } from "./list-item-text-schema.js";
import { listTitleSchema } from "./list-title-schema.js";

const listSearchListHitSchema = z.strictObject({
  kind: z.literal("list"),
  listId: listIdSchema,
  title: listTitleSchema,
  listType: listTypeSchema,
});

const listSearchItemHitSchema = z.strictObject({
  kind: z.literal("item"),
  itemId: listItemIdSchema,
  listId: listIdSchema,
  text: listItemTextSchema,
  status: listItemStatusSchema,
  checked: z.boolean(),
  listTitle: listTitleSchema,
  listType: listTypeSchema,
});

export const listSearchResultSchema = z.discriminatedUnion("kind", [
  listSearchListHitSchema,
  listSearchItemHitSchema,
]);

export const listSearchPageSchema = z.strictObject({
  items: z.array(listSearchResultSchema),
  hasMore: z.boolean(),
});
