// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isNameEndAt } from "./is-name-end-at.js";
import { namesMatchAt } from "./names-match-at.js";

export const matchedNameAt = (
  text: string,
  nameStart: number,
  names: readonly string[],
): string | null =>
  names.find(
    (name) => namesMatchAt(text, nameStart, name) && isNameEndAt(text, nameStart + name.length),
  ) ?? null;
