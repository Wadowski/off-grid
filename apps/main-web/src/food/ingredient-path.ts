// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { INGREDIENTS_PATH } from "./constants.js";

export const ingredientPath = (ingredientId: string): string =>
  `${INGREDIENTS_PATH}/${encodeURIComponent(ingredientId)}`;
