// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const continuesIntoLetter = (text: string, index: number): boolean => {
  const codePoint = text.codePointAt(index);
  return codePoint !== undefined && /^\p{L}$/u.test(String.fromCodePoint(codePoint));
};
