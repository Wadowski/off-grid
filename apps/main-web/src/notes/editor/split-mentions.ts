// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionSegment } from "../types.js";
import { isMentionBoundary } from "./is-mention-boundary.js";
import { matchedNameAt } from "./matched-name-at.js";
import { unambiguousMentionNames } from "./unambiguous-mention-names.js";

const AT = "@";

export const splitMentions = (text: string, names: readonly string[]): MentionSegment[] => {
  const usable = unambiguousMentionNames(names);
  const segments: MentionSegment[] = [];
  let plainStart = 0;
  let index = 0;
  while (index < text.length) {
    const matched =
      text.charAt(index) === AT && isMentionBoundary(text, index)
        ? matchedNameAt(text, index + AT.length, usable)
        : null;
    if (matched === null) {
      index++;
      continue;
    }
    if (plainStart < index) {
      segments.push({ kind: "text", value: text.slice(plainStart, index) });
    }
    segments.push({
      kind: "mention",
      name: text.slice(index + AT.length, index + AT.length + matched.length),
    });
    index += AT.length + matched.length;
    plainStart = index;
  }
  if (plainStart < text.length) {
    segments.push({ kind: "text", value: text.slice(plainStart) });
  }
  return segments;
};
