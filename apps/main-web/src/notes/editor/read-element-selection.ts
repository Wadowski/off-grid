// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TextSelection } from "../../text-editing/types.js";

export const readElementSelection = (element: HTMLTextAreaElement | null): TextSelection | null =>
  element === null ? null : { start: element.selectionStart, end: element.selectionEnd };
