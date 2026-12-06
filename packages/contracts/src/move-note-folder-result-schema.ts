// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteFolderSchema } from "./note-folder-schema.js";

export const moveNoteFolderResultSchema = z.strictObject({
  folder: noteFolderSchema,
  crossOwnerNotice: z.boolean(),
});
