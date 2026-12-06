// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { hasExactlyOneOwner } from "./has-exactly-one-owner.js";

export const isValidNoteRecord = (record: {
  ownerUserId: string | null;
  ownerFamilyId: string | null;
  openTodoCount: number;
  totalTodoCount: number;
}): boolean =>
  hasExactlyOneOwner(record.ownerUserId, record.ownerFamilyId) &&
  record.openTodoCount <= record.totalTodoCount;
