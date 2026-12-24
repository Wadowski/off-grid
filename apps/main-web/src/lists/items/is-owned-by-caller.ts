// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../../types.js";
import type { ListOwner } from "./types.js";

export const isOwnedByCaller = (
  list: ListOwner,
  userId: string | null,
  families: readonly FamilySummary[],
): boolean =>
  list.ownerFamilyId === null
    ? list.ownerUserId === userId
    : families.some((family) => family.id === list.ownerFamilyId);
