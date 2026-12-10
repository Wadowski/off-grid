// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_FORMAT_MARKERS } from "../constants.js";
import type { TextEdit } from "../types.js";

export const wrapInCodeFence = (edit: TextEdit): TextEdit => {
  const { text, selectionStart: start, selectionEnd: end } = edit;
  const fence = `${NOTE_FORMAT_MARKERS.codeFence}\n`;
  const before = text.slice(0, start);
  const selected = text.slice(start, end);
  const after = text.slice(end);
  const block = `${fence}${selected}\n${NOTE_FORMAT_MARKERS.codeFence}`;
  const innerStart = start + fence.length;
  return {
    text: before + block + after,
    selectionStart: innerStart,
    selectionEnd: innerStart + selected.length,
  };
};
