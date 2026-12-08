// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isNameCharacter } from "./is-name-character.js";

export const isMentionStart = (text: string, index: number): boolean =>
  text[index] === "@" && (index === 0 || !isNameCharacter(text[index - 1] ?? ""));
