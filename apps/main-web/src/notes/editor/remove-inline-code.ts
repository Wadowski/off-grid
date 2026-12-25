// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { replaceInlineCode } from "../../text-editing/replace-inline-code.js";

export const removeInlineCode = (line: string): string => replaceInlineCode(line, () => " ");
