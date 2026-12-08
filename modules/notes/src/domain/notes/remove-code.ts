// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isFenceLine } from "./is-fence-line.js";
import { removeInlineCode } from "./remove-inline-code.js";

export const removeCode = (content: string): string => {
  let insideFence = false;
  return content
    .split("\n")
    .map((line) => {
      if (isFenceLine(line)) {
        insideFence = !insideFence;
        return "";
      }
      return insideFence ? "" : removeInlineCode(line);
    })
    .join("\n");
};
