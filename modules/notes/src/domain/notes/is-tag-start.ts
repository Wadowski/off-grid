// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const isTagStart = (text: string, hashIndex: number): boolean =>
  hashIndex === 0 || /\s/.test(text[hashIndex - 1] ?? "");
