// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const normalize = (name: string): string => name.toLowerCase();

export const unambiguousMentionNames = (names: readonly string[]): string[] =>
  names
    .filter((name) => names.filter((other) => normalize(other) === normalize(name)).length === 1)
    .sort((left, right) => right.length - left.length);
