// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER } from "./constants.js";
import type { NoteListItem, NoteOwner } from "./types.js";

export const toOwnerTrashItems = (
  items: readonly NoteListItem[],
  owner: NoteOwner,
): NoteListItem[] =>
  items.filter((item) =>
    owner === PERSONAL_OWNER ? item.ownerFamilyId === null : item.ownerFamilyId === owner,
  );
