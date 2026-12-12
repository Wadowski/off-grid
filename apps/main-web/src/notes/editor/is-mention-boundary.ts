// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isNameCharacter } from "./is-name-character.js";

export const isMentionBoundary = (text: string, atIndex: number): boolean =>
  atIndex === 0 || !isNameCharacter(text.charAt(atIndex - 1));
