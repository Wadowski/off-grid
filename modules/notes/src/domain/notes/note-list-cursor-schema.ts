// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteListQuerySchema } from "@offgrid/contracts";
import { z } from "zod";

export const noteListCursorSchema = z.strictObject({
  pinned: z.boolean(),
  sortValue: z.iso.datetime(),
  noteId: z.uuid(),
  sort: noteListQuerySchema.shape.sort.unwrap(),
  direction: noteListQuerySchema.shape.direction.unwrap(),
});
