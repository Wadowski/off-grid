// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListCursor } from "../../types.js";
import { noteListCursorSchema } from "./note-list-cursor-schema.js";
import { parseJsonOrNull } from "./parse-json-or-null.js";

export const decodeNoteCursor = (value: string): NoteListCursor | null => {
  const parsed = noteListCursorSchema.safeParse(
    parseJsonOrNull(Buffer.from(value, "base64url").toString("utf8")),
  );
  return parsed.success ? parsed.data : null;
};
