// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MoveConfirmKind, NoteOwner } from "./types.js";

export const toMoveConfirmKind = (
  sourceOwner: NoteOwner,
  targetOwner: NoteOwner,
): MoveConfirmKind => (sourceOwner === targetOwner ? "same-owner" : "cross-owner");
