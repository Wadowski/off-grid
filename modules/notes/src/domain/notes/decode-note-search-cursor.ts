// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSearchCursor } from "../../types.js";
import { noteSearchCursorSchema } from "./note-search-cursor-schema.js";
import { parseJsonOrNull } from "./parse-json-or-null.js";

export const decodeNoteSearchCursor = (value: string): NoteSearchCursor | null => {
  const parsed = noteSearchCursorSchema.safeParse(
    parseJsonOrNull(Buffer.from(value, "base64url").toString("utf8")),
  );
  return parsed.success ? parsed.data : null;
};
