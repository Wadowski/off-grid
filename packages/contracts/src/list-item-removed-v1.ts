// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { listItemRemovedPayloadSchema } from "./list-item-event-payload-schema.js";

export const listItemRemovedV1 = defineEvent({
  name: "item-removed-v1",
  version: 1,
  schema: listItemRemovedPayloadSchema,
});
