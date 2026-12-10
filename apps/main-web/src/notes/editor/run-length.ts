// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const runLength = (text: string, start: number, character: string): number => {
  let end = start;
  while (end < text.length && text[end] === character) {
    end++;
  }
  return end - start;
};
