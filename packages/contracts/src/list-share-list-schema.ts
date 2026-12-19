// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listShareSchema } from "./list-share-schema.js";

export const listShareListSchema = z.object({
  shares: z.array(listShareSchema),
});
