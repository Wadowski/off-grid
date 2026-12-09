// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteListQuerySchema } from "@offgrid/contracts";
import { z } from "zod";

const MAX_SORT_VALUE_LENGTH = 1000;

export const noteListCursorSchema = z
  .strictObject({
    pinned: z.boolean(),
    sortValue: z.string().min(1).max(MAX_SORT_VALUE_LENGTH),
    noteId: z.uuid(),
    sort: noteListQuerySchema.shape.sort.unwrap(),
    direction: noteListQuerySchema.shape.direction.unwrap(),
  })
  .refine(
    (cursor) => cursor.sort === "title" || !Number.isNaN(Date.parse(cursor.sortValue)),
    { path: ["sortValue"] },
  );
