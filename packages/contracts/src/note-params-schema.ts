// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteIdSchema } from "./note-id-schema.js";

export const noteParamsSchema = z.object({
  id: noteIdSchema,
});
