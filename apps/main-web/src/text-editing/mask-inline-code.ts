// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { replaceInlineCode } from "./replace-inline-code.js";

export const maskInlineCode = (line: string): string =>
  replaceInlineCode(line, (spanLength) => " ".repeat(spanLength));
