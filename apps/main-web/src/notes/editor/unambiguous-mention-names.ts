// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { normalizeMentionName } from "./normalize-mention-name.js";

export const unambiguousMentionNames = (names: readonly string[]): string[] =>
  names
    .filter(
      (name) =>
        names.filter((other) => normalizeMentionName(other) === normalizeMentionName(name))
          .length === 1,
    )
    .sort((left, right) => right.length - left.length);
