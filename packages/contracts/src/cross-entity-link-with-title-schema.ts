// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { crossEntityLinkEndSchema } from "./cross-entity-link-end-schema.js";
import { crossEntityLinkSchema } from "./cross-entity-link-schema.js";

export const crossEntityLinkWithTitleSchema = crossEntityLinkSchema.extend({
  title: z.string().max(255),
  end: crossEntityLinkEndSchema.optional(),
  canRemove: z.boolean(),
});
