// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NotesActor } from "../../types.js";

export const toTrashFilterWhere = (actor: NotesActor) => ({
  deletedAt: { not: null },
  OR: [
    { userId: actor.userId, familyId: null },
    ...(actor.familyId === null ? [] : [{ familyId: actor.familyId }]),
  ],
});
