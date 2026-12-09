// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ShareTargetCursor } from "../../types.js";
import { parseJsonOrNull } from "../notes/parse-json-or-null.js";
import { shareTargetCursorSchema } from "./share-target-cursor-schema.js";

export const decodeShareTargetCursor = (value: string): ShareTargetCursor | null => {
  const parsed = shareTargetCursorSchema.safeParse(
    parseJsonOrNull(Buffer.from(value, "base64url").toString("utf8")),
  );
  return parsed.success ? parsed.data : null;
};
