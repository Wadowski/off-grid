// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findBacktickRun } from "./find-backtick-run.js";
import { runLength } from "./run-length.js";

export const replaceInlineCode = (
  line: string,
  replacement: (spanLength: number) => string,
): string => {
  let result = "";
  let index = 0;
  while (index < line.length) {
    if (line[index] !== "`") {
      result += line[index];
      index++;
      continue;
    }
    const openLength = runLength(line, index, "`");
    const closeStart = findBacktickRun(line, index + openLength, openLength);
    if (closeStart === -1) {
      result += line.slice(index, index + openLength);
      index += openLength;
      continue;
    }
    const spanEnd = closeStart + openLength;
    result += replacement(spanEnd - index);
    index = spanEnd;
  }
  return result;
};
