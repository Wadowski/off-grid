// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { GrantAccessType, NoteAccessLevel } from "../types.js";

export const resolveEndAccess = (
  isOwnedByCaller: boolean,
  grantAccess: GrantAccessType | null,
): NoteAccessLevel | null => {
  if (isOwnedByCaller) {
    return "owner";
  }
  return grantAccess;
};
