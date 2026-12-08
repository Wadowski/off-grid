// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteTrashCursor } from "../../types.js";
import { noteTrashCursorSchema } from "./note-trash-cursor-schema.js";
import { parseJsonOrNull } from "./parse-json-or-null.js";

export const decodeNoteTrashCursor = (value: string): NoteTrashCursor | null => {
  const parsed = noteTrashCursorSchema.safeParse(
    parseJsonOrNull(Buffer.from(value, "base64url").toString("utf8")),
  );
  return parsed.success ? parsed.data : null;
};
