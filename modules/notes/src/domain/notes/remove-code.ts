// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Fence } from "../../types.js";
import { closesFence, openFence } from "./is-fence-line.js";
import { removeInlineCode } from "./remove-inline-code.js";

export const removeCode = (content: string): string => {
  let fence: Fence | null = null;
  return content
    .split("\n")
    .map((line) => {
      if (fence === null) {
        fence = openFence(line);
        return fence === null ? removeInlineCode(line) : "";
      }
      if (closesFence(line, fence)) {
        fence = null;
      }
      return "";
    })
    .join("\n");
};
