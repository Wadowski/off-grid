// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_TITLE_MAX_LENGTH, noteListQuerySchema } from "@offgrid/contracts";
import { z } from "zod";

const cursorBase = {
  pinned: z.boolean(),
  noteId: z.uuid(),
  direction: noteListQuerySchema.shape.direction.unwrap(),
};

const dateSortValueSchema = z.iso.datetime();

export const noteListCursorSchema = z.discriminatedUnion("sort", [
  z.strictObject({ ...cursorBase, sort: z.literal("updated"), sortValue: dateSortValueSchema }),
  z.strictObject({ ...cursorBase, sort: z.literal("created"), sortValue: dateSortValueSchema }),
  z.strictObject({
    ...cursorBase,
    sort: z.literal("title"),
    sortValue: z.string().min(1).max(NOTE_TITLE_MAX_LENGTH),
  }),
]);
