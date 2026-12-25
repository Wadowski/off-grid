// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedListEntry, SharedListItem } from "../../types.js";

export const toSharedListItem = (entry: SharedListEntry): SharedListItem => ({
  id: entry.listId,
  title: entry.title,
  mentions: entry.mentions,
  listType: entry.listType,
  archived: entry.archived,
  accessType: entry.accessType,
  version: entry.version,
  updatedAt: entry.updatedAt,
});
