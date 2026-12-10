// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Fence } from "../../types.js";

const OPENING_FENCE = /^\s*(`{3,}|~{3,})(.*)/;
const CLOSING_FENCE = /^\s*(`+|~+)\s*$/;

export const openFence = (line: string): Fence | null => {
  const match = OPENING_FENCE.exec(line);
  if (match === null) {
    return null;
  }
  const run = match[1] ?? "";
  const info = match[2] ?? "";
  if (run.startsWith("`") && info.includes("`")) {
    return null;
  }
  return { char: run.charAt(0), length: run.length };
};

export const closesFence = (line: string, fence: Fence): boolean => {
  const run = CLOSING_FENCE.exec(line)?.[1];
  return run !== undefined && run.charAt(0) === fence.char && run.length >= fence.length;
};
