// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListCursor } from "../../types.js";

export const encodeNoteCursor = (cursor: NoteListCursor): string =>
  Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
