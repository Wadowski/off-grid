// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ShareTargetCursor } from "../../types.js";
import { shareTargetCursorSchema } from "./share-target-cursor-schema.js";

export const decodeShareTargetCursor = (value: string): ShareTargetCursor | null => {
  const parsed = shareTargetCursorSchema.safeParse(parseBase64Json(value));
  return parsed.success ? parsed.data : null;
};

const parseBase64Json = (value: string): unknown => {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
  } catch {
    return null;
  }
};
