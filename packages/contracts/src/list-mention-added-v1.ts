// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { listMentionAddedPayloadSchema } from "./list-mention-added-payload-schema.js";

export const listMentionAddedV1 = defineEvent({
  name: "list-mention-added-v1",
  version: 1,
  schema: listMentionAddedPayloadSchema,
});
