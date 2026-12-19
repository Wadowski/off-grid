// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { listItemCreatedPayloadSchema } from "./list-item-event-payload-schema.js";

export const listItemCreatedV1 = defineEvent({
  name: "item-created-v1",
  version: 1,
  schema: listItemCreatedPayloadSchema,
});
