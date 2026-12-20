// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem } from "../types.js";

export const LIST_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f" as ListItem["listId"];
export const ITEM_ID = "9d1c2b3a-4e5f-4a6b-8c7d-0e1f2a3b4c5d" as ListItem["id"];
export const OTHER_ITEM_ID = "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5e" as ListItem["id"];

export const buildListItem = (overrides: Partial<ListItem> = {}): ListItem => ({
  id: ITEM_ID,
  listId: LIST_ID,
  ownerUserId: null,
  ownerFamilyId: "7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c",
  listType: "shopping",
  text: "Milk",
  status: "to_buy",
  checked: false,
  assigneeUserId: null,
  version: 1,
  deletedAt: null,
  mentions: [],
  createdAt: "2026-01-02T03:04:05.000Z",
  updatedAt: "2026-01-02T03:04:05.000Z",
  ...overrides,
});
