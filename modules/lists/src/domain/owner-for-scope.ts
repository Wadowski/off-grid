// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListOwner, ListScope, ListsActor } from "../types.js";

export const ownerForScope = (scope: ListScope, actor: ListsActor): ListOwner | null => {
  if (scope === "personal") {
    return { ownerUserId: actor.userId, ownerFamilyId: null };
  }
  if (actor.familyId === null) {
    return null;
  }
  return { ownerUserId: null, ownerFamilyId: actor.familyId };
};
