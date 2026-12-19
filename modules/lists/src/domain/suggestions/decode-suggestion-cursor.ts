// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { suggestionCursorSchema } from "../../constants.js";
import type { SuggestionCursor } from "../../types.js";
import { parseBase64Json } from "../shares/parse-base64-json.js";

export const decodeSuggestionCursor = (value: string): SuggestionCursor | null => {
  const parsed = suggestionCursorSchema.safeParse(parseBase64Json(value));
  return parsed.success ? parsed.data : null;
};
