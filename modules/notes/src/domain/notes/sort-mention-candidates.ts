// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionCandidate } from "../../types.js";

export const sortMentionCandidates = (
  candidates: readonly MentionCandidate[],
): MentionCandidate[] =>
  [...candidates].sort((left, right) => left.displayName.localeCompare(right.displayName));
