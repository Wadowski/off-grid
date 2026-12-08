// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isMentionStart } from "./is-mention-start.js";
import { matchMentionNameAt } from "./match-mention-name-at.js";
import { removeCode } from "./remove-code.js";
import { unambiguousMentionCandidates } from "./unambiguous-mention-candidates.js";
import type { MentionCandidate } from "../../types.js";

const NAME_START_OFFSET = 1;

export const findMentionCandidates = (
  content: string,
  candidates: readonly MentionCandidate[],
): string[] => {
  const visibleText = removeCode(content);
  const usable = unambiguousMentionCandidates(candidates);
  const userIds = new Set<string>();
  let index = 0;
  while (index < visibleText.length) {
    const matched = isMentionStart(visibleText, index)
      ? matchMentionNameAt(visibleText, index + NAME_START_OFFSET, usable)
      : null;
    if (matched === null) {
      index++;
      continue;
    }
    userIds.add(matched.userId);
    index += NAME_START_OFFSET + matched.displayName.length;
  }
  return [...userIds];
};
