// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const sameTypeCodes = (current: readonly string[], next: readonly string[]): boolean =>
  current.length === next.length && current.every((code, index) => code === next[index]);
