// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { isLinkablePair } from "./is-linkable-pair.js";
import { linkableEntityTypeSchema } from "./linkable-entity-type-schema.js";
import { uuidSchema } from "./uuid-schema.js";

export const createCrossEntityLinkRequestSchema = z
  .object({
    sourceType: linkableEntityTypeSchema,
    sourceId: uuidSchema,
    targetType: linkableEntityTypeSchema,
    targetId: uuidSchema,
  })
  .refine((request) => isLinkablePair(request.sourceType, request.targetType), {
    message: "These two kinds of item cannot be linked.",
    path: ["targetType"],
  });
