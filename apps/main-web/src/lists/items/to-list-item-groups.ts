// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem, ListItemGroups } from "./types.js";

export const toListItemGroups = (items: readonly ListItem[]): ListItemGroups => ({
  open: items.filter((item) => !item.checked),
  done: items.filter((item) => item.checked),
});
