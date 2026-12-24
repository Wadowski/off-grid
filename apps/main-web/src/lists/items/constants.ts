// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemsState } from "./types.js";

export const LIST_ITEM_CONFLICT_STATUS = 409;

export const LIST_ITEM_CONFLICT_CODE = "VERSION_CONFLICT";

export const EMPTY_LIST_ITEMS_STATE: ListItemsState = {
  status: "loading",
  items: [],
  notice: "none",
};

export const LIST_ITEM_MARK_AS_TEXT_IDS = {
  open: "lists.items.markAs.open",
  done: "lists.items.markAs.done",
  to_buy: "lists.items.markAs.toBuy",
  bought: "lists.items.markAs.bought",
} as const;
