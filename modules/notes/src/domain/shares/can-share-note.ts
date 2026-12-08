// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteOwner } from "../../types.js";
import { canOrganizeNote } from "../notes/can-organize-note.js";

export const canShareNote = (owner: NoteOwner, userId: string, isFamilyMember: boolean): boolean =>
  canOrganizeNote(owner, userId, isFamilyMember);
