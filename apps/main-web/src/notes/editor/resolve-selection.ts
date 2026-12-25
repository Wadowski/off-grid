// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TextSelection } from "../../text-editing/types.js";

export const resolveSelection = (
  element: HTMLTextAreaElement | null,
  remembered: TextSelection | null,
  contentLength: number,
): TextSelection => {
  if (element !== null) {
    return { start: element.selectionStart, end: element.selectionEnd };
  }
  return remembered ?? { start: contentLength, end: contentLength };
};
