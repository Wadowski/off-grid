// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ActingContext, LinkableNoteRow } from "../types.js";

export const isNoteOwnedBy = (note: LinkableNoteRow, acting: ActingContext): boolean =>
  (acting.familyId !== null && note.familyId === acting.familyId) ||
  (note.userId !== null && note.userId === acting.userId);
