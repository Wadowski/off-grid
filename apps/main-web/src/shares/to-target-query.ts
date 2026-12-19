// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toTargetQuery = (text: string): string | undefined => {
  const trimmed = text.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};
