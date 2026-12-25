// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TextChange } from "../types.js";
import type { TextChangeResult, TextSelection } from "../../text-editing/types.js";

export const applyTextChange = (
  content: string,
  selection: TextSelection,
  change: TextChange,
): TextChangeResult => {
  const edit = change({
    text: content,
    selectionStart: selection.start,
    selectionEnd: selection.end,
  });
  return {
    content: edit.text,
    selection: { start: edit.selectionStart, end: edit.selectionEnd },
  };
};
