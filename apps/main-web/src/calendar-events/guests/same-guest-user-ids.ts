// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const ascending = (left: string, right: string): number => left.localeCompare(right);

export const sameGuestUserIds = (first: readonly string[], second: readonly string[]): boolean => {
  const left = [...first].sort(ascending);
  const right = [...second].sort(ascending);
  return left.length === right.length && left.every((value, index) => value === right[index]);
};
