// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findBacktickRun } from "./find-backtick-run.js";
import { runLength } from "./run-length.js";

export const removeInlineCode = (line: string): string => {
  let visible = "";
  let index = 0;
  while (index < line.length) {
    if (line[index] !== "`") {
      visible += line[index];
      index++;
      continue;
    }
    const openLength = runLength(line, index, "`");
    const closeStart = findBacktickRun(line, index + openLength, openLength);
    if (closeStart === -1) {
      visible += line.slice(index, index + openLength);
      index += openLength;
      continue;
    }
    visible += " ";
    index = closeStart + openLength;
  }
  return visible;
};
