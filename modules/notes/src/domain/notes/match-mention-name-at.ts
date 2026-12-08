// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isMentionNameEnd } from "./is-mention-name-end.js";
import type { MentionCandidate } from "../../types.js";

const namesMatchAt = (text: string, start: number, displayName: string): boolean =>
  text.slice(start, start + displayName.length).toLowerCase() === displayName.toLowerCase();

export const matchMentionNameAt = (
  text: string,
  nameStart: number,
  candidates: readonly MentionCandidate[],
): MentionCandidate | null =>
  candidates.find(
    (candidate) =>
      namesMatchAt(text, nameStart, candidate.displayName) &&
      isMentionNameEnd(text, nameStart + candidate.displayName.length),
  ) ?? null;
