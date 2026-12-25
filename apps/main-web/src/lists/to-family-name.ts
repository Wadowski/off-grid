// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../types.js";

export const toFamilyName = (
  families: readonly FamilySummary[],
  familyId: string | null,
): string | null => families.find((family) => family.id === familyId)?.name ?? null;
