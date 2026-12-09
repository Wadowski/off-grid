// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_SEARCH_WORD_LIMIT } from "../../constants.js";

export const toSearchQuery = (text: string): string | null => {
  const words = text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 0)
    .slice(0, NOTE_SEARCH_WORD_LIMIT);
  return words.length === 0 ? null : words.map((word) => `${word}:*`).join(" & ");
};
