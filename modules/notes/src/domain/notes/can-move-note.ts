// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteAccess } from "../../types.js";

export const canMoveNote = (access: NoteAccess, ownerFamilyId: string | null): boolean =>
  access === "manage" || (access === "edit" && ownerFamilyId !== null);
