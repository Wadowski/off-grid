// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listScopeSchema } from "./list-scope-schema.js";
import { listTitleSchema } from "./list-title-schema.js";
import { listTypeSchema } from "./list-type-schema.js";

export const createListRequestSchema = z.strictObject({
  scope: listScopeSchema,
  title: listTitleSchema.default(""),
  listType: listTypeSchema.default("general"),
});
