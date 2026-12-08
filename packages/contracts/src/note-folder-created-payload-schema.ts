// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";
import { noteFolderEventPayloadShape } from "./note-folder-event-payload-schema.js";

export const noteFolderCreatedPayloadSchema = z
  .strictObject(noteFolderEventPayloadShape)
  .refine(
    (payload) => hasExactlyOneOwner(payload.ownerUserId, payload.ownerFamilyId),
    "Exactly one of ownerUserId and ownerFamilyId must be set.",
  );
