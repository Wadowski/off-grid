// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListRow, ListSearchListHit } from "../../types.js";

export const toListSearchListHit = (list: ListRow): ListSearchListHit => ({
  kind: "list",
  listId: list.listId,
  title: list.title,
  listType: list.listType,
});
