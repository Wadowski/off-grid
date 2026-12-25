// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { normalizeMentionName } from "./normalize-mention-name.js";

export const namesMatchAt = (text: string, start: number, name: string): boolean =>
  normalizeMentionName(text.slice(start, start + name.length)) === normalizeMentionName(name);
