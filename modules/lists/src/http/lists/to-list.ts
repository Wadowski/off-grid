// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListRecord } from "../../types.js";

export const toList = (list: ListRecord) => ({
  id: list.id,
  ownerUserId: list.ownerUserId,
  ownerFamilyId: list.ownerFamilyId,
  title: list.title,
  listType: list.listType,
  archived: list.archived,
  deletedAt: list.deletedAt === null ? null : list.deletedAt.toISOString(),
  mentions: list.mentions,
  version: list.version,
  createdAt: list.createdAt.toISOString(),
  updatedAt: list.updatedAt.toISOString(),
});
