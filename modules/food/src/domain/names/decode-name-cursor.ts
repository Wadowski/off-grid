// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { uuidSchema } from "@offgrid/contracts";
import { z } from "zod";
import type { NameCursor } from "../../types.js";

const nameCursorSchema = z.tuple([z.string(), uuidSchema]);

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const decodeNameCursor = (encoded: string): NameCursor | null => {
  const parsed = nameCursorSchema.safeParse(
    parseJson(Buffer.from(encoded, "base64url").toString("utf8")),
  );
  return parsed.success ? { nameKey: parsed.data[0], id: parsed.data[1] } : null;
};
