// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listCursorSchema } from "../constants.js";
import type { ListCursor } from "../types.js";

export const decodeListCursor = (cursor: string): ListCursor | null => {
  try {
    const parsed = listCursorSchema.safeParse(
      JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
};
