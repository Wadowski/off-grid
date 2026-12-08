// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteTrashCursor } from "../../types.js";

export const encodeNoteTrashCursor = (cursor: NoteTrashCursor): string =>
  Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
