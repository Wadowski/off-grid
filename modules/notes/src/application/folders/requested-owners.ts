// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ownerForScope } from "../../domain/notes/owner-for-scope.js";
import type { NoteFolderListQuery, NoteOwner, NotesActor } from "../../types.js";

export const requestedOwners = (
  scope: NoteFolderListQuery["scope"],
  actor: NotesActor,
): NoteOwner[] => {
  const scopes = scope === undefined ? (["personal", "family"] as const) : ([scope] as const);
  return scopes.flatMap((item) => {
    const owner = ownerForScope(item, actor);
    return owner === null ? [] : [owner];
  });
};
