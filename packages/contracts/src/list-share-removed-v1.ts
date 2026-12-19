// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { listShareRemovedPayloadSchema } from "./list-share-removed-payload-schema.js";

export const listShareRemovedV1 = defineEvent({
  name: "list-share-removed-v1",
  version: 1,
  schema: listShareRemovedPayloadSchema,
});
