// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientCursor } from "../../types.js";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const decodeIngredientCursor = (encoded: string): IngredientCursor | null => {
  const parsed = parseJson(Buffer.from(encoded, "base64url").toString("utf8"));
  if (!Array.isArray(parsed) || parsed.length !== 2) {
    return null;
  }
  const [nameKey, id] = parsed;
  if (typeof nameKey !== "string" || typeof id !== "string" || !UUID_PATTERN.test(id)) {
    return null;
  }
  return { nameKey, id };
};
