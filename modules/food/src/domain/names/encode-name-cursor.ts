// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NameCursor } from "../../types.js";

export const encodeNameCursor = (cursor: NameCursor): string =>
  Buffer.from(JSON.stringify([cursor.nameKey, cursor.id])).toString("base64url");
