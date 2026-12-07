// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { runLength } from "./run-length.js";

export const findBacktickRun = (text: string, from: number, length: number): number => {
  let index = text.indexOf("`", from);
  while (index !== -1) {
    const found = runLength(text, index, "`");
    if (found === length) {
      return index;
    }
    index = text.indexOf("`", index + found);
  }
  return -1;
};
