// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../../types.js";

export const toMemberListFamilyId = (
  ownerFamilyId: string | null,
  families: readonly FamilySummary[],
): string | null => (families.some((family) => family.id === ownerFamilyId) ? ownerFamilyId : null);
