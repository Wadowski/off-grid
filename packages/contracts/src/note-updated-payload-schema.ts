// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { noteEventPayloadShape } from "./note-event-payload-schema.js";
import { timestampSchema } from "./timestamp-schema.js";

export const noteUpdatedPayloadSchema = z
  .strictObject({
    ...noteEventPayloadShape,
    pinned: z.boolean(),
    archived: z.boolean(),
    deletedAt: timestampSchema.nullable(),
  })
  .refine(
    (payload) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  );
