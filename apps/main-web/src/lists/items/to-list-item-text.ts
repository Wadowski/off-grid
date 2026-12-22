// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LIST_ITEM_TEXT_MAX_LENGTH } from "@offgrid/contracts";

export const toListItemText = (raw: string): string | null => {
  const text = raw.trim();
  return text.length === 0 || text.length > LIST_ITEM_TEXT_MAX_LENGTH ? null : text;
};
