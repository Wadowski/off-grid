// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessType } from "@offgrid/access-control";

const ACCESS_ORDER: Readonly<Record<AccessType, number>> = { view: 1, edit: 2, manage: 3 };

export const meetsAccess = (level: AccessType | null, needed: AccessType): boolean =>
  level !== null && ACCESS_ORDER[level] >= ACCESS_ORDER[needed];
