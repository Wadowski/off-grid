// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MENTION_QUERY_MAX_LENGTH } from "../constants.js";
import type { MentionQuery } from "../types.js";
import { isNameCharacter } from "./is-name-character.js";
import { maskCode } from "./mask-code.js";

const AT = "@";

const lineStartOf = (content: string, caret: number): number =>
  content.lastIndexOf("\n", caret - 1) + 1;

const isMentionStartAt = (content: string, index: number): boolean =>
  index === 0 || !isNameCharacter(content.charAt(index - 1));

export const findMentionQuery = (content: string, caret: number): MentionQuery | null => {
  if (caret < 0 || caret > content.length) {
    return null;
  }
  const lineStart = lineStartOf(content, caret);
  const beforeCaret = content.slice(lineStart, caret);
  const atOffset = beforeCaret.lastIndexOf(AT);
  if (atOffset === -1) {
    return null;
  }
  const query = beforeCaret.slice(atOffset + AT.length);
  const start = lineStart + atOffset;
  if (query.length > MENTION_QUERY_MAX_LENGTH) {
    return null;
  }
  if (!isMentionStartAt(content, start)) {
    return null;
  }
  if (maskCode(content).charAt(start) !== AT) {
    return null;
  }
  return { start, caret, query };
};
