// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const optionIdOf = (listboxId: string, itemKey: string): string =>
  `${listboxId}-option-${itemKey.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
