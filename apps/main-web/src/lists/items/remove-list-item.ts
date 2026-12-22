// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem } from "./types.js";

export const removeListItem = (items: readonly ListItem[], itemId: string): readonly ListItem[] =>
  items.filter((item) => item.id !== itemId);
