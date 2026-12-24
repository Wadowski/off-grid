// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MENTION_QUERY_MAX_LENGTH } from "./constants.js";
import type { MentionQuery } from "./types.js";
import { findLineStart } from "../text-editing/find-line-start.js";
import { isMentionBoundary } from "./is-mention-boundary.js";
import { maskCode } from "../text-editing/mask-code.js";

const AT = "@";

export const findMentionQuery = (content: string, caret: number): MentionQuery | null => {
  if (caret < 0 || caret > content.length) {
    return null;
  }
  const lineStart = findLineStart(content, caret);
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
  if (!isMentionBoundary(content, start)) {
    return null;
  }
  if (maskCode(content).charAt(start) !== AT) {
    return null;
  }
  return { start, caret, query };
};
