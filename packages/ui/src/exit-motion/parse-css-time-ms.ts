// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const parseCssTimeMs = (value: string): number => {
  const trimmed = value.trim();
  const amount = parseFloat(trimmed);
  if (Number.isNaN(amount)) {
    return 0;
  }
  return trimmed.endsWith("ms") ? amount : amount * 1000;
};
