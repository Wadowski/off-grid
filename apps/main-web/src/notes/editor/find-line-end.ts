// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const findLineEnd = (text: string, position: number): number => {
  const newline = text.indexOf("\n", position);
  return newline === -1 ? text.length : newline;
};
