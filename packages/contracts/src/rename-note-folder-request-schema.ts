// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { nameSchema } from "./name-schema.js";

export const renameNoteFolderRequestSchema = z.strictObject({
  name: nameSchema,
});
