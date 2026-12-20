// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem } from "./types.js";

export const applyListItemChange = (
  items: readonly ListItem[],
  itemId: string,
  change: Partial<ListItem>,
): readonly ListItem[] => items.map((item) => (item.id === itemId ? { ...item, ...change } : item));
