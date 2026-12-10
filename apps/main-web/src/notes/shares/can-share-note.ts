// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ShareNoteAccess } from "./types.js";

export const canShareNote = (access: ShareNoteAccess, isFamilyNote: boolean): boolean =>
  access === "manage" || (isFamilyNote && access === "edit");
