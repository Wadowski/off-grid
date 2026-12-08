// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteAccessLevel, NoteShareAccessLevel } from "../types.js";

export const resolveNoteAccess = (
  isOwnedByCaller: boolean,
  shareAccess: NoteShareAccessLevel | null,
): NoteAccessLevel | null => {
  if (isOwnedByCaller) {
    return "owner";
  }
  return shareAccess;
};
