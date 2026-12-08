// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteMentionAddedPayloadSchema } from "./note-mention-added-payload-schema.js";

export const noteMentionAddedV1 = defineEvent({
  name: "note-mention-added-v1",
  version: 1,
  schema: noteMentionAddedPayloadSchema,
});
