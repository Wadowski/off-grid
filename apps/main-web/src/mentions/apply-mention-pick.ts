// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TextChangeResult } from "../text-editing/types.js";
import type { MentionQuery } from "./types.js";

export const applyMentionPick = (
  content: string,
  query: MentionQuery,
  displayName: string,
): TextChangeResult => {
  const inserted = `@${displayName} `;
  const next = content.slice(0, query.start) + inserted + content.slice(query.caret);
  const caret = query.start + inserted.length;
  return { content: next, selection: { start: caret, end: caret } };
};
