// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListQuery, NotesActor } from "../../types.js";

export const toScopeWhere = (scope: NoteListQuery["scope"], actor: NotesActor) => {
  if (scope === undefined) {
    return {};
  }
  if (scope === "personal") {
    return { userId: actor.userId, familyId: null };
  }
  return { familyId: actor.familyId };
};
