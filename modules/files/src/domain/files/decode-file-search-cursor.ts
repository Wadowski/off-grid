// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchCursor } from "../../types.js";
import { fileSearchCursorSchema } from "./file-search-cursor-schema.js";
import { parseJsonOrNull } from "./parse-json-or-null.js";

export const decodeFileSearchCursor = (encoded: string): FileSearchCursor | null => {
  const payload = parseJsonOrNull(Buffer.from(encoded, "base64url").toString("utf8"));
  const parsed = fileSearchCursorSchema.safeParse(payload);
  return parsed.success ? parsed.data : null;
};
