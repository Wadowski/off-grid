// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteShareSchema } from "./note-share-schema.js";

export const noteShareListSchema = z.object({
  shares: z.array(noteShareSchema),
});
