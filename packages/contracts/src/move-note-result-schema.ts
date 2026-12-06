// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteSchema } from "./note-schema.js";

export const moveNoteResultSchema = z.strictObject({
  note: noteSchema,
  crossOwnerNotice: z.boolean(),
});
