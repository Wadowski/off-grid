// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TextEdit } from "../types.js";
import { findLineEnd } from "./find-line-end.js";
import { findLineStart } from "../../text-editing/find-line-start.js";

export const toggleLinePrefix = (edit: TextEdit, prefix: string): TextEdit => {
  const { text, selectionStart: start, selectionEnd: end } = edit;
  const lineStart = findLineStart(text, start);
  const lineEnd = findLineEnd(text, end);
  const block = text.slice(lineStart, lineEnd);
  const lines = block.split("\n");
  const allPrefixed = lines.every((line) => line.startsWith(prefix));
  const updated = lines
    .map((line) => (allPrefixed ? line.slice(prefix.length) : prefix + line))
    .join("\n");
  const firstLineShift = allPrefixed ? -prefix.length : prefix.length;
  const totalShift = updated.length - block.length;
  return {
    text: text.slice(0, lineStart) + updated + text.slice(lineEnd),
    selectionStart: Math.max(lineStart, start + firstLineShift),
    selectionEnd: end + totalShift,
  };
};
