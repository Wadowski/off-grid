// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientCursor } from "../../types.js";

export const encodeIngredientCursor = (cursor: IngredientCursor): string =>
  Buffer.from(JSON.stringify([cursor.nameKey, cursor.id])).toString("base64url");
