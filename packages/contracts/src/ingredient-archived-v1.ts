// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { ingredientArchivedPayloadSchema } from "./ingredient-event-payload-schema.js";

export const ingredientArchivedV1 = defineEvent({
  name: "ingredient-archived-v1",
  version: 1,
  schema: ingredientArchivedPayloadSchema,
});
