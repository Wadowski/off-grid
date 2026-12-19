// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListRecord } from "../types.js";

export const toListRemovedPayload = (list: ListRecord) => ({
  listId: list.id,
  ownerUserId: list.ownerUserId,
  ownerFamilyId: list.ownerFamilyId,
  version: list.version,
});
