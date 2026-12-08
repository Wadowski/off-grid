// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionCandidate } from "../../types.js";

const displayNameKey = (displayName: string): string => displayName.toLowerCase();

const isSharedName = (
  candidates: readonly MentionCandidate[],
  candidate: MentionCandidate,
): boolean =>
  candidates.filter(
    (other) => displayNameKey(other.displayName) === displayNameKey(candidate.displayName),
  ).length > 1;

export const unambiguousMentionCandidates = (
  candidates: readonly MentionCandidate[],
): MentionCandidate[] =>
  candidates
    .filter((candidate) => !isSharedName(candidates, candidate))
    .sort((left, right) => right.displayName.length - left.displayName.length);
