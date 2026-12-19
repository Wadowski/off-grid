// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { listItemUpdatedPayloadSchema } from "./list-item-event-payload-schema.js";

export const listItemUpdatedV1 = defineEvent({
  name: "item-updated-v1",
  version: 1,
  schema: listItemUpdatedPayloadSchema,
});
