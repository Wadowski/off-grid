// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileSearchQuerySchema } from "@offgrid/contracts";
import { decodeFileSearchCursor } from "../../domain/files/decode-file-search-cursor.js";

export const fileSearchRouteQuerySchema = fileSearchQuerySchema.extend({
  cursor: fileSearchQuerySchema.shape.cursor.refine(
    (cursor) => cursor === undefined || decodeFileSearchCursor(cursor) !== null,
    "The cursor is not valid",
  ),
});
