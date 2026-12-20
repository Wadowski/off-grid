// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isNameCharacter } from "./is-name-character.js";

export const isMentionNameEnd = (text: string, index: number): boolean =>
  index >= text.length || !isNameCharacter(text[index] ?? "");
